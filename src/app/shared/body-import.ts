import { environment } from 'src/environments/environment';

export var BODYIMPORT = new URLSearchParams();
    BODYIMPORT.append("token", environment.redcapToken);
    BODYIMPORT.append("content", "record");
    BODYIMPORT.append("format", "json");
    BODYIMPORT.append("type", "flat");

    BODYIMPORT.append("overwriteBehavior", "normal")
    BODYIMPORT.append("forceAutoNumber", "false")
    BODYIMPORT.append("returnContent", "count");
    
    BODYIMPORT.append("returnFormat", "json");