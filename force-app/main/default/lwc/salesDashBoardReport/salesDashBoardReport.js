import { LightningElement, track } from 'lwc';
// Apex imports — wire up once field mapping is confirmed
// import getReportData from '@salesforce/apex/SalesDashBoardReportController.getReportData';

export default class SalesDashBoardReport extends LightningElement {

    @track filters = {
        hod: 'All',
        state: 'All',
        salesTeamMemberName: '',
        activityTypes: 'All',
        date: new Date().toISOString().slice(0, 10)
    };

    @track records = [];
    @track recordsForDisplay = [];
    @track isLoading = false;

    @track detailModal = {
        isVisible: false,
        isLoading: false,
        title: '',
        columns: [],
        data: [],
        errorMessage: null
    };

    // Filter options — populate from Apex once connected
    hodOptions = [{ label: 'All', value: 'All' }];
    activityOptions = [{ label: 'All', value: 'All' }];
    stateOptions = [
        { label: 'All', value: 'All' },
        { label: 'Andhra Pradesh', value: 'Andhra Pradesh' },
        { label: 'Arunachal Pradesh', value: 'Arunachal Pradesh' },
        { label: 'Assam', value: 'Assam' },
        { label: 'Bihar', value: 'Bihar' },
        { label: 'Chhattisgarh', value: 'Chhattisgarh' },
        { label: 'Goa', value: 'Goa' },
        { label: 'Gujarat', value: 'Gujarat' },
        { label: 'Haryana', value: 'Haryana' },
        { label: 'Himachal Pradesh', value: 'Himachal Pradesh' },
        { label: 'Jharkhand', value: 'Jharkhand' },
        { label: 'Karnataka', value: 'Karnataka' },
        { label: 'Kerala', value: 'Kerala' },
        { label: 'Madhya Pradesh', value: 'Madhya Pradesh' },
        { label: 'Maharashtra', value: 'Maharashtra' },
        { label: 'Manipur', value: 'Manipur' },
        { label: 'Meghalaya', value: 'Meghalaya' },
        { label: 'Mizoram', value: 'Mizoram' },
        { label: 'Nagaland', value: 'Nagaland' },
        { label: 'Odisha', value: 'Odisha' },
        { label: 'Punjab', value: 'Punjab' },
        { label: 'Rajasthan', value: 'Rajasthan' },
        { label: 'Sikkim', value: 'Sikkim' },
        { label: 'Tamil Nadu', value: 'Tamil Nadu' },
        { label: 'Telangana', value: 'Telangana' },
        { label: 'Tripura', value: 'Tripura' },
        { label: 'Uttar Pradesh', value: 'Uttar Pradesh' },
        { label: 'Uttarakhand', value: 'Uttarakhand' },
        { label: 'West Bengal', value: 'West Bengal' },
        { label: 'Delhi', value: 'Delhi' },
        { label: 'Jammu and Kashmir', value: 'Jammu and Kashmir' },
        { label: 'Ladakh', value: 'Ladakh' },
        { label: 'Chandigarh', value: 'Chandigarh' },
        { label: 'Puducherry', value: 'Puducherry' }
    ];

    // Sort state
    currentSortColumn = '';
    isAscending = true;

    sortFieldOptions = [
        { label: 'HOD', value: 'hod' },
        { label: 'State', value: 'state' },
        { label: 'Sales Team Member', value: 'salesTeamMemberName' },
        { label: 'Date', value: 'date' },
        { label: 'Morning Attendance', value: 'morningAttendance' },
        { label: 'Evening Attendance', value: 'eveningAttendance' },
        { label: 'First Check-In Time', value: 'firstCheckinTime' },
        { label: 'Last Check-Out Time', value: 'lastCheckoutTime' },
        { label: 'Activity Types', value: 'activityTypes' },
        { label: 'Visit Count', value: 'visitCount' },
        { label: 'Visit Plan', value: 'visitPlan' },
        { label: 'To Be Visited', value: 'toBeVisited' },
        { label: 'Visit Agenda', value: 'visitAgenda' },
        { label: 'Visit Outcome (DSR)', value: 'visitOutcome' }
    ];

    sortDirectionOptions = [
        { label: 'Ascending', value: true },
        { label: 'Descending', value: false }
    ];

    connectedCallback() {
        this.fetchData();
    }

    handleFilterChange(event) {
        const field = event.target.name;
        this.filters[field] = event.detail.value;
        this.fetchData();
    }

    fetchData() {
        this.isLoading = true;
        // Replace with actual Apex call once field mapping is confirmed:
        // getReportData({ filters: this.filters })
        //     .then(data => { this.records = data; this.recordsForDisplay = data; })
        //     .catch(error => console.error(error))
        //     .finally(() => { this.isLoading = false; });

        // Placeholder until Apex is wired
        this.records = [];
        this.recordsForDisplay = [];
        this.isLoading = false;
    }

    handleSort(event) {
        const fieldName = event.currentTarget.dataset.field;
        if (this.currentSortColumn === fieldName) {
            this.isAscending = !this.isAscending;
        } else {
            this.isAscending = true;
            this.currentSortColumn = fieldName;
        }
        this.performSort(fieldName, this.isAscending);
    }

    handleMobileSortChange(event) {
        const fieldName = event.detail.value;
        if (this.currentSortColumn === fieldName) {
            this.isAscending = !this.isAscending;
        } else {
            this.isAscending = true;
            this.currentSortColumn = fieldName;
        }
        this.performSort(fieldName, this.isAscending);
    }

    handleMobileSortDirectionChange(event) {
        this.isAscending = event.detail.value === 'true' || event.detail.value === true;
        if (this.currentSortColumn) {
            this.performSort(this.currentSortColumn, this.isAscending);
        }
    }

    performSort(fieldName, ascending) {
        let data = [...this.recordsForDisplay];
        data.sort((a, b) => {
            let valA = a[fieldName] ? a[fieldName] : '';
            let valB = b[fieldName] ? b[fieldName] : '';
            if (typeof valA === 'string') { valA = valA.toLowerCase(); valB = valB.toLowerCase(); }
            if (valA < valB) return ascending ? -1 : 1;
            if (valA > valB) return ascending ? 1 : -1;
            return 0;
        });
        this.recordsForDisplay = data;
    }

    handleOpenCheckinPopup(event) {
        event.preventDefault();
        const rowIndex = event.target.dataset.index;
        const row = this.recordsForDisplay[rowIndex];
        this.detailModal.title = 'First Check-In Details (' + row.salesTeamMemberName + ')';
        this.detailModal.errorMessage = null;
        this.detailModal.data = [];
        this.detailModal.columns = [
            { label: 'Sales Team Member', fieldName: 'salesTeamMemberName', type: 'text' },
            { label: 'Date', fieldName: 'date', type: 'text' },
            { label: 'First Check-In Time', fieldName: 'firstCheckinTime', type: 'text' },
            { label: 'Visit Location', fieldName: 'visitLocation', type: 'text' }
        ];
        this.detailModal.isVisible = true;
        // Fetch check-in detail data via Apex when ready
    }

    handleOpenCheckoutPopup(event) {
        event.preventDefault();
        const rowIndex = event.target.dataset.index;
        const row = this.recordsForDisplay[rowIndex];
        this.detailModal.title = 'Last Check-Out Details (' + row.salesTeamMemberName + ')';
        this.detailModal.errorMessage = null;
        this.detailModal.data = [];
        this.detailModal.columns = [
            { label: 'Sales Team Member', fieldName: 'salesTeamMemberName', type: 'text' },
            { label: 'Date', fieldName: 'date', type: 'text' },
            { label: 'Last Check-Out Time', fieldName: 'lastCheckoutTime', type: 'text' },
            { label: 'Visit Location', fieldName: 'visitLocation', type: 'text' }
        ];
        this.detailModal.isVisible = true;
        // Fetch check-out detail data via Apex when ready
    }

    handleOpenVisitPopup(event) {
        event.preventDefault();
        const rowIndex = event.target.dataset.index;
        const row = this.recordsForDisplay[rowIndex];
        this.detailModal.title = 'Visit Details (' + row.salesTeamMemberName + ')';
        this.detailModal.errorMessage = null;
        this.detailModal.data = [];
        this.detailModal.columns = [
            { label: 'Customer Details', fieldName: 'visitCustomerDetails', type: 'text', wrapText: true },
            { label: 'Visit Plan', fieldName: 'visitPlan', type: 'text', wrapText: true },
            { label: 'To Be Visited', fieldName: 'toBeVisited', type: 'text', wrapText: true },
            { label: 'Visit Agenda', fieldName: 'visitAgenda', type: 'text', wrapText: true },
            { label: 'Activity Types', fieldName: 'activityTypes', type: 'text', wrapText: true },
            { label: 'Visit Outcome (DSR)', fieldName: 'visitOutcome', type: 'text', wrapText: true }
        ];
        this.detailModal.isVisible = true;
        // Fetch visit detail data via Apex when ready
    }

    detailModal__close() {
        this.detailModal.isVisible = false;
    }

    handleDownload() {
        const headers = [
            'HOD', 'State', 'Sales Team Member', 'Date',
            'Morning Attendance', 'Evening Attendance',
            'First Check-In Time', 'Last Check-Out Time',
            'Activity Types', 'Visit Count', 'Visit Location',
            'Visit Customer Details', 'Visit Plan', 'To Be Visited',
            'Visit Agenda', 'Visit Outcome (DSR)'
        ];
        const fields = [
            'hod', 'state', 'salesTeamMemberName', 'date',
            'morningAttendance', 'eveningAttendance',
            'firstCheckinTime', 'lastCheckoutTime',
            'activityTypes', 'visitCount', 'visitLocation',
            'visitCustomerDetails', 'visitPlan', 'toBeVisited',
            'visitAgenda', 'visitOutcome'
        ];

        let csv = headers.map(h => `"${h}"`).join(',') + '\n';
        this.records.forEach(row => {
            csv += fields.map(f => `"${row[f] || ''}"`).join(',') + '\n';
        });

        const link = document.createElement('a');
        link.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURI(csv));
        link.setAttribute('download', `Sales_Dashboard_Report_${this.filters.date}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    downloadDetailModalAsExcel() {
        if (!this.detailModal.data || this.detailModal.data.length === 0) {
            alert('No data to download');
            return;
        }
        const headers = this.detailModal.columns.map(c => c.label);
        const fieldNames = this.detailModal.columns.map(c => c.fieldName);
        let csv = headers.map(h => `"${h}"`).join(',') + '\n';
        this.detailModal.data.forEach(row => {
            csv += fieldNames.map(f => `"${String(row[f] || '').replace(/"/g, '""')}"`).join(',') + '\n';
        });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([csv], { type: 'application/octet-stream' }));
        link.download = (this.detailModal.title || 'detail').replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_').toLowerCase() + '.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}
