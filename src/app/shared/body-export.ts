import { environment } from 'src/environments/environment';

export var BODYEXPORT = new URLSearchParams();
    BODYEXPORT.append("token", environment.redcapToken);
    BODYEXPORT.append("content", "record");
    BODYEXPORT.append("format", "json");
    BODYEXPORT.append("type", "flat");

    BODYEXPORT.append("rawOrLabel", "raw");
    BODYEXPORT.append("rawOrLabelHeaders", "raw");
    BODYEXPORT.append("exportCheckboxLabel", "true");
    BODYEXPORT.append("exportSurveyFields", "false");
    BODYEXPORT.append("exportDataAccessGroups", "false");
    
    BODYEXPORT.append("returnFormat", "json");