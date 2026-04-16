import { LightningElement, api } from 'lwc';

export default class SalesDashboardModal extends LightningElement {
    @api headerTitle = 'Details';
    @api type = 'List'; // 'AttendanceLog' for images or 'List' for data
    @api data = []; // Array of objects matching PopupDetailWrapper
    @api showModal = false;
    @api showcheckin = false;
    @api showchecout = false;

    handleClose() {
        this.dispatchEvent(new CustomEvent('close'));
    }

    get isTypeImage() {
        return this.type === 'AttendanceLog'; 
    }

    get isTypeList() {
        return this.type === 'TodayVisits' || this.type === 'MonthVisits' || this.type === 'TargetActivity' || this.type === 'RouteCheckOut';
    }
}