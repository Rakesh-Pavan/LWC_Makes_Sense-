public with sharing class FeatureFlagController {
    
    @AuraEnabled(cacheable=true)
    public static Boolean isAgentforceFeatureEnabled() {
        // Use getInstance() to avoid SOQL limits
        Feature_Flag__mdt flag = Feature_Flag__mdt.getInstance('New_Agentforce_Integration');
        
        // Return true only if the record exists AND the checkbox is checked
        return (flag != null && flag.Is_Active__c);
    }
}