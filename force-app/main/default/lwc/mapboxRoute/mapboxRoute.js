import { LightningElement, track, wire } from 'lwc';
import { loadScript, loadStyle } from 'lightning/platformResourceLoader';
import MAPBOXGL_JS  from '@salesforce/resourceUrl/mapboxgl_js';
import MAPBOXGL_CSS from '@salesforce/resourceUrl/mapboxgl_css';
import getAccessToken from '@salesforce/apex/MapboxConfigController.getAccessToken';

// NOTE: No "/* global mapboxgl */" needed — LWS fix uses this.mapboxLib instead

export default class MapboxRoute extends LightningElement {

    // ── Tracked state ──────────────────────────────────────────
    @track origin      = { address: '', lat: '', lng: '', inputMode: 'address' };
    @track destination = { address: '', lat: '', lng: '', inputMode: 'address' };
    @track travelMode  = 'driving';
    @track distance    = null;
    @track duration    = null;
    @track isLoading   = false;
    @track errorMessage = '';

    // ── Internal flags ─────────────────────────────────────────
    mapboxToken    = '';
    map            = null;
    mapboxLib      = null;   // ✅ LWS FIX: holds captured window.mapboxgl reference
    mapInitialized = false;
    libLoaded      = false;
    markers        = [];

    // ── Wire: load Mapbox access token from Custom Metadata ────
    @wire(getAccessToken)
    wiredToken({ error, data }) {
        if (data) {
            this.mapboxToken = data;
            this.loadMapboxLibrary();
        } else if (error) {
            this.errorMessage =
                'Failed to load Mapbox configuration. ' +
                'Check that a Mapbox_Config__mdt record named "Default" exists.';
        }
    }

    // ── Load Mapbox GL JS + CSS from Static Resources ──────────
    loadMapboxLibrary() {
        if (this.libLoaded) return;
        Promise.all([
            loadScript(this, MAPBOXGL_JS),
            loadStyle(this, MAPBOXGL_CSS)
        ])
        .then(() => {
            this.libLoaded = true;

            // ✅ LWS FIX: Capture window.mapboxgl immediately in the .then() callback.
            // With LWS ON, scripts loaded via loadScript do NOT register bare globals.
            // We must capture window.mapboxgl here — this is the only moment it is
            // accessible in the LWS sandbox before the context shifts.
            this.mapboxLib = window.mapboxgl;

            if (!this.mapboxLib) {
                this.errorMessage = 'Mapbox library loaded but window.mapboxgl is unavailable. '
                    + 'Ensure the Static Resource contains the full mapbox-gl.js file.';
                return;
            }
            this.initMap();
        })
        .catch(err => {
            this.errorMessage = 'Failed to load Mapbox library: ' + err.message;
        });
    }

    // ── renderedCallback: safety net if DOM wasn't ready yet ───
    renderedCallback() {
        if (this.libLoaded && this.mapboxLib && this.mapboxToken && !this.mapInitialized) {
            this.initMap();
        }
    }

    // ── Initialize Mapbox map ──────────────────────────────────
    initMap() {
        if (this.mapInitialized || !this.mapboxLib) return;
        const container = this.template.querySelector('.map-container');
        if (!container) return;   // DOM not ready yet; renderedCallback will retry

        this.mapboxLib.accessToken = this.mapboxToken;

        this.map = new this.mapboxLib.Map({
            container : container,
            style     : 'mapbox://styles/mapbox/streets-v12',
            center    : [78.9629, 20.5937],   // Default center: India
            zoom      : 4
        });
        this.mapInitialized = true;
    }

    // ── Input mode toggles ─────────────────────────────────────
    handleOriginModeAddress() { this.origin      = { ...this.origin,      inputMode: 'address' }; }
    handleOriginModeCoords()  { this.origin      = { ...this.origin,      inputMode: 'coords'  }; }
    handleDestModeAddress()   { this.destination = { ...this.destination, inputMode: 'address' }; }
    handleDestModeCoords()    { this.destination = { ...this.destination, inputMode: 'coords'  }; }

    // ── Field change handlers ──────────────────────────────────
    handleOriginAddress(e) { this.origin      = { ...this.origin,      address: e.target.value }; }
    handleOriginLat(e)     { this.origin      = { ...this.origin,      lat:     e.target.value }; }
    handleOriginLng(e)     { this.origin      = { ...this.origin,      lng:     e.target.value }; }
    handleDestAddress(e)   { this.destination = { ...this.destination, address: e.target.value }; }
    handleDestLat(e)       { this.destination = { ...this.destination, lat:     e.target.value }; }
    handleDestLng(e)       { this.destination = { ...this.destination, lng:     e.target.value }; }

    // ── Travel mode ────────────────────────────────────────────
    setDriving() { this.travelMode = 'driving'; }
    setWalking()  { this.travelMode = 'walking'; }

    // ── Geocode an address → { lat, lng } ─────────────────────
    async geocodeAddress(address) {
        const encoded = encodeURIComponent(address);
        const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encoded}.json`
                  + `?access_token=${this.mapboxToken}&limit=1`;
        const res  = await fetch(url);
        const data = await res.json();
        if (data.features && data.features.length > 0) {
            const [lng, lat] = data.features[0].center;
            return { lat, lng };
        }
        throw new Error(`Could not geocode: "${address}". Try a more specific address.`);
    }

    // ── Resolve a location to { lat, lng } ────────────────────
    async getCoordinates(location) {
        if (location.inputMode === 'address') {
            if (!location.address.trim()) throw new Error('Please enter an address for both locations.');
            return this.geocodeAddress(location.address.trim());
        }
        if (!location.lat || !location.lng) throw new Error('Please enter both Latitude and Longitude.');
        const lat = parseFloat(location.lat);
        const lng = parseFloat(location.lng);
        if (isNaN(lat) || isNaN(lng))   throw new Error('Invalid coordinates. Please enter numbers only.');
        if (lat < -90  || lat > 90)     throw new Error('Latitude must be between -90 and 90.');
        if (lng < -180 || lng > 180)    throw new Error('Longitude must be between -180 and 180.');
        return { lat, lng };
    }

    // ── Main action: geocode → directions → draw ───────────────
    async calculateRoute() {
        this.errorMessage = '';
        this.distance     = null;
        this.duration     = null;
        this.isLoading    = true;

        try {
            const [originCoords, destCoords] = await Promise.all([
                this.getCoordinates(this.origin),
                this.getCoordinates(this.destination)
            ]);

            const profile = this.travelMode === 'driving'
                ? 'mapbox/driving'
                : 'mapbox/walking';

            const url = `https://api.mapbox.com/directions/v5/${profile}/`
                      + `${originCoords.lng},${originCoords.lat};`
                      + `${destCoords.lng},${destCoords.lat}`
                      + `?geometries=geojson&overview=full&access_token=${this.mapboxToken}`;

            const res  = await fetch(url);
            const data = await res.json();

            if (!data.routes || data.routes.length === 0) {
                throw new Error('No route found between these two locations.');
            }

            const route      = data.routes[0];
            const distanceKm = (route.distance / 1000).toFixed(2);
            const totalMins  = Math.round(route.duration / 60);
            const hours      = Math.floor(totalMins / 60);
            const mins       = totalMins % 60;

            this.distance = distanceKm + ' km';
            this.duration = hours > 0 ? `${hours}h ${mins}m` : `${totalMins} min`;

            this.drawRoute(route.geometry, originCoords, destCoords);

        } catch (err) {
            this.errorMessage = err.message;
        } finally {
            this.isLoading = false;
        }
    }

    // ── Remove all existing markers ────────────────────────────
    clearMarkers() {
        this.markers.forEach(m => m.remove());
        this.markers = [];
    }

    // ── Draw route + markers on the map ───────────────────────
    drawRoute(geometry, origin, destination) {
        this.clearMarkers();

        if (this.map.getLayer('route'))  this.map.removeLayer('route');
        if (this.map.getSource('route')) this.map.removeSource('route');

        this.map.addSource('route', {
            type: 'geojson',
            data: { type: 'Feature', properties: {}, geometry }
        });

        this.map.addLayer({
            id     : 'route',
            type   : 'line',
            source : 'route',
            layout : { 'line-join': 'round', 'line-cap': 'round' },
            paint  : {
                'line-color'   : '#0176d3',
                'line-width'   : 5,
                'line-opacity' : 0.85
            }
        });

        // ✅ Using this.mapboxLib instead of bare mapboxgl global
        const originMarker = new this.mapboxLib.Marker({ color: '#22C55E' })
            .setLngLat([origin.lng, origin.lat])
            .setPopup(new this.mapboxLib.Popup().setHTML('<strong>📍 Origin</strong>'))
            .addTo(this.map);

        const destMarker = new this.mapboxLib.Marker({ color: '#EF4444' })
            .setLngLat([destination.lng, destination.lat])
            .setPopup(new this.mapboxLib.Popup().setHTML('<strong>🏁 Destination</strong>'))
            .addTo(this.map);

        this.markers.push(originMarker, destMarker);

        // Fit map viewport to show the full route
        const coords = geometry.coordinates;
        const bounds = coords.reduce(
            (b, c) => b.extend(c),
            new this.mapboxLib.LngLatBounds(coords[0], coords[0])
        );
        this.map.fitBounds(bounds, { padding: 60 });
    }

    // ── Computed CSS classes ───────────────────────────────────
    get drivingBtnClass()       { return this.travelMode === 'driving'            ? 'mode-btn mode-btn-active' : 'mode-btn'; }
    get walkingBtnClass()       { return this.travelMode === 'walking'            ? 'mode-btn mode-btn-active' : 'mode-btn'; }
    get originAddressBtnClass() { return this.origin.inputMode === 'address'      ? 'tab-btn tab-btn-active'  : 'tab-btn'; }
    get originCoordsBtnClass()  { return this.origin.inputMode === 'coords'       ? 'tab-btn tab-btn-active'  : 'tab-btn'; }
    get destAddressBtnClass()   { return this.destination.inputMode === 'address' ? 'tab-btn tab-btn-active'  : 'tab-btn'; }
    get destCoordsBtnClass()    { return this.destination.inputMode === 'coords'  ? 'tab-btn tab-btn-active'  : 'tab-btn'; }

    get originIsAddressMode() { return this.origin.inputMode      === 'address'; }
    get originIsCoordsMode()  { return this.origin.inputMode      === 'coords';  }
    get destIsAddressMode()   { return this.destination.inputMode === 'address'; }
    get destIsCoordsMode()    { return this.destination.inputMode === 'coords';  }

    get hasResults() { return this.distance !== null && this.duration !== null; }

    get travelModeLabel() {
        return this.travelMode === 'driving' ? '🚗 Driving' : '🚶 Walking';
    }
}