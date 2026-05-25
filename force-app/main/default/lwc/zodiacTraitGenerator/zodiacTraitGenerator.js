import { LightningElement, track } from 'lwc';
// import toast event
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
export default class ZodiacTraitGenerator extends LightningElement {
    userName;
    dateOfBirth;
    @track userProfile = {};
    showProfile = false;
    zodiacSigns = [
    {
        sign: 'Capricorn',
        from: '12-22',
        to: '01-19',
        emoji: '🐐',
        element: 'Earth',
        ruler: 'Saturn',
        trait: "You build empires from patience and discipline. Where others see obstacles, you see the next step up the mountain. Your ambition is quiet but immovable — you don't announce your goals, you achieve them. Mastery, legacy, and respect are the currencies you live by."
    },
    {
        sign: 'Aquarius',
        from: '01-20',
        to: '02-18',
        emoji: '🏺',
        element: 'Air',
        ruler: 'Uranus',
        trait: "You think in futures others haven't imagined yet. Conventional wisdom bores you — you're drawn to what could be, not what is. Your detachment isn't coldness; it's perspective. You care deeply about humanity even when individual people puzzle you."
    },
    {
        sign: 'Pisces',
        from: '02-19',
        to: '03-20',
        emoji: '🐟',
        element: 'Water',
        ruler: 'Neptune',
        trait: "You feel the world as a symphony of invisible currents. Empathy is your superpower and your burden — you absorb what others carry. Your imagination is oceanic, your intuition rarely wrong. The boundary between dream and reality is, for you, pleasantly thin."
    },
    {
        sign: 'Aries',
        from: '03-21',
        to: '04-19',
        emoji: '🐏',
        element: 'Fire',
        ruler: 'Mars',
        trait: "You arrive first and ask questions later. Born with fire in your veins, you don't hesitate — you ignite. Your courage is instinctive, your enthusiasm contagious. You may burn bridges, but you also blaze trails. Fearlessness is simply your factory setting."
    },
    {
        sign: 'Taurus',
        from: '04-20',
        to: '05-20',
        emoji: '🐂',
        element: 'Earth',
        ruler: 'Venus',
        trait: "You understand that the finest things in life are earned slowly. Comfort, beauty, and loyalty aren't luxuries to you — they're necessities. Your stubbornness is really just integrity by another name. When you commit, you mean it, and you expect the same in return."
    },
    {
        sign: 'Gemini',
        from: '05-21',
        to: '06-20',
        emoji: '👯',
        element: 'Air',
        ruler: 'Mercury',
        trait: "Your mind is a kaleidoscope — constantly turning, constantly brilliant. You can hold two contradictory ideas simultaneously and find the truth in both. Boredom is your enemy, curiosity your compass. You don't contain multitudes; you are multitudes, and that is your gift."
    },
    {
        sign: 'Cancer',
        from: '06-21',
        to: '07-22',
        emoji: '🦀',
        element: 'Water',
        ruler: 'Moon',
        trait: "You are the keeper of memories, the builder of homes, the guardian of what matters. Your shell is not weakness — it's wisdom. Beneath it lives a love so fierce it frightens you sometimes. You sense what isn't said, remember what others forget, and nurture without condition."
    },
    {
        sign: 'Leo',
        from: '07-23',
        to: '08-22',
        emoji: '🦁',
        element: 'Fire',
        ruler: 'Sun',
        trait: "You were made to shine, and you know it. Not from vanity, but from a genuine belief that warmth and generosity should be shared widely. You lead with your heart, give with both hands, and command any room without trying. Your loyalty, once earned, is a crown you never remove."
    },
    {
        sign: 'Virgo',
        from: '08-23',
        to: '09-22',
        emoji: '🌾',
        element: 'Earth',
        ruler: 'Mercury',
        trait: "You see what others overlook and fix what others ignore. Your precision isn't perfectionism — it's love expressed through attention. You hold yourself to an exacting standard because you believe things can always be better, people included. Your care is embedded in every detail."
    },
    {
        sign: 'Libra',
        from: '09-23',
        to: '10-22',
        emoji: '⚖️',
        element: 'Air',
        ruler: 'Venus',
        trait: "You see every side of every argument — which makes you a brilliant mediator and an agonized decision-maker. Beauty and justice are not separate things to you; they're the same impulse. You build harmony wherever you go, even at the cost of your own peace. Fairness is your faith."
    },
    {
        sign: 'Scorpio',
        from: '10-23',
        to: '11-21',
        emoji: '🦂',
        element: 'Water',
        ruler: 'Pluto',
        trait: "You feel everything with intensity, whether it's love, ambition, or truth. You have a gift for seeing through façades, but that doesn't mean you reveal what you see. Transformation is your currency — you are reborn more times than most people change careers. Your power is earned in the dark."
    },
    {
        sign: 'Sagittarius',
        from: '11-22',
        to: '12-21',
        emoji: '🏹',
        element: 'Fire',
        ruler: 'Jupiter',
        trait: "You are the eternal seeker — of truth, of horizons, of meaning. Freedom isn't a preference; it's oxygen. Your optimism is philosophical, your laughter disarming, your honesty sometimes blunt to the point of bruising. You aim your arrow at the biggest targets and refuse to shrink the sky."
    }
    ];
    
    handleNameChange(event){
        this.userName = event.target.value;
    }

    handleDateChange(event){
        this.dateOfBirth = event.target.value;
    }

    handleSubmit(){
        if(!this.userName || !this.dateOfBirth){
            // this.showProfile = false;
            const event = new ShowToastEvent({
                title: 'Error',
                message: 'Please fill in all fields',
                variant: 'error'
            });
            this.dispatchEvent(event);
        }
        console.log(this.userName, this.dateOfBirth);
        let userDob = new Date(this.dateOfBirth);
        const userMonth = userDob.getMonth()+1;
        const userDate = userDob.getDate();
        console.log(userMonth, userDate);
        this.userProfile = this.getZodiacTraits(userMonth, userDate);
    }

    getZodiacTraits(month, date){
        for(let sign of this.zodiacSigns){
                let [fromMonth, fromDate] = sign.from.split('-').map(Number);
                let [toMonth, toDate] = sign.to.split('-').map(Number);
                if((month === fromMonth && date >= fromDate) || (month === toMonth && date <= toDate)){
                    this.showProfile = true;
                    return sign;                
            }
        }
    }
}