import { environment } from 'src/environments/environment';

export const BODYEXPORT_REPORT = new URLSearchParams();	
    BODYEXPORT_REPORT.append('token', environment.redcapToken);	
    BODYEXPORT_REPORT.append('content', 'report');	
    BODYEXPORT_REPORT.append('format', 'json');	

    BODYEXPORT_REPORT.append('rawOrLabel', 'raw');	
    BODYEXPORT_REPORT.append('rawOrLabelHeaders', 'raw');	
    BODYEXPORT_REPORT.append('exportCheckboxLabel', 'true');	

    BODYEXPORT_REPORT.append('returnFormat', 'json');