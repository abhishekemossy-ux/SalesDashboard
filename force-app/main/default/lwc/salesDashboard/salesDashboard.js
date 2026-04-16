import { LightningElement, track, wire } from 'lwc';
import getDashboardDatatableData from '@salesforce/apex/SalesDashboardController.getDashboardDatatableData';
import getPopUpData from '@salesforce/apex/SalesDashboardController.getPopUpData';
import getFilter from '@salesforce/apex/SalesDashboardController.getFilter';
import fetchCurrentUserInformation from '@salesforce/apex/SalesDashboardController.fetchCurrentUserInformation';
import getMonthlyAttendanceApex from '@salesforce/apex/SP_DashboardCtrl.getMonthlyAttendance';
import getMonthlyVisitsApex from '@salesforce/apex/SP_DashboardCtrl.getMonthlyVisits';
import getTargetActivity from '@salesforce/apex/SP_DashboardCtrl.getTargetActivity';
import getTodayVisits from '@salesforce/apex/SP_DashboardCtrl.getTodayVisits';
import getEmployeePerformanceDetails from '@salesforce/apex/SP_DashboardCtrl.getEmployeePerformanceDetails';
import getLocalConveyanceData from '@salesforce/apex/SP_DashboardCtrl.getLocalConveyanceData';
import getLastCaptureImage from '@salesforce/apex/SP_DashboardCtrl.getLastCaptureImage';

import { loadScript } from 'lightning/platformResourceLoader';
// import sheetjs from '@salesforce/resourceUrl/sheetjs'; // Not available, using CSV fallback

const MONTHS = [
    { label: 'Jan Target', field: 'jantar' }, { label: 'Jan Achievement', field: 'janach' }, { label: 'Jan Distance', field: 'jandist' },
    { label: 'Feb Target', field: 'febtar' }, { label: 'Feb Achievement', field: 'febach' }, { label: 'Feb Distance', field: 'febdist' },
    { label: 'Mar Target', field: 'martar' }, { label: 'Mar Achievement', field: 'marach' }, { label: 'Mar Distance', field: 'mardist' },
    { label: 'Apr Target', field: 'aprtar' }, { label: 'Apr Achievement', field: 'aprach' }, { label: 'Apr Distance', field: 'aprdist' },
    { label: 'May Target', field: 'maytar' }, { label: 'May Achievement', field: 'mayach' }, { label: 'May Distance', field: 'maydist' },
    { label: 'Jun Target', field: 'juntar' }, { label: 'Jun Achievement', field: 'junach' }, { label: 'Jun Distance', field: 'jundist' },
    { label: 'Jul Target', field: 'jultar' }, { label: 'Jul Achievement', field: 'julach' }, { label: 'Jul Distance', field: 'juldist' },
    { label: 'Aug Target', field: 'augtar' }, { label: 'Aug Achievement', field: 'augach' }, { label: 'Aug Distance', field: 'augdist' },
    { label: 'Sep Target', field: 'septar' }, { label: 'Sep Achievement', field: 'sepach' }, { label: 'Sep Distance', field: 'sepdist' },
    { label: 'Oct Target', field: 'octtar' }, { label: 'Oct Achievement', field: 'octach' }, { label: 'Oct Distance', field: 'octdist' },
    { label: 'Nov Target', field: 'novtar' }, { label: 'Nov Achievement', field: 'novach' }, { label: 'Nov Distance', field: 'novdist' },
    { label: 'Dec Target', field: 'dectar' }, { label: 'Dec Achievement', field: 'decach' }, { label: 'Dec Distance', field: 'decdist' }
];

const QUARTERS = [
    { label: 'Q1 Target', field: 'q1' }, { label: 'Q1 Achievement', field: 'q1ach' }, { label: 'Q1 Distance', field: 'q1dist' },
    { label: 'Q2 Target', field: 'q2' }, { label: 'Q2 Achievement', field: 'q2ach' }, { label: 'Q2 Distance', field: 'q2dist' },
    { label: 'Q3 Target', field: 'q3' }, { label: 'Q3 Achievement', field: 'q3ach' }, { label: 'Q3 Distance', field: 'q3dist' },
    { label: 'Q4 Target', field: 'q4' }, { label: 'Q4 Achievement', field: 'q4ach' }, { label: 'Q4 Distance', field: 'q4dist' }
];

export default class SalesDashboard extends LightningElement {
    @track filters = {
        department: 'All',
        companyCode: 'All',
        state: 'All',
        empNo: '',
        name: '',
        designation: 'All',
        date: new Date().toISOString().slice(0, 10),
        quarter: '',
        selectedValuesString: '',

    };
    @track monthList = MONTHS;
    @track quarterList = QUARTERS;
    @track dashboardData = [];
    @track isLoading = false;
    @track isQuarterView = false;
    @track selectedQuarter = 'Q4';

    // Mock Options - In real app, load these from Apex or Schema
    deptOptions = [{ label: 'All', value: 'All' }];
    //stateOptions = [{ label: 'All', value: 'All' }, { label: 'DL', value: 'DL' }, { label: 'UP', value: 'UP' }];
    desigOptions = [{ label: 'All', value: 'All' }];
    companyOptions = [{ label: 'All', value: 'All' }];
    quarterOptions = [{ label: 'Q1', value: 'Q1' }, { label: 'Q2', value: 'Q2' }, { label: 'Q3', value: 'Q3' }, { label: 'Q4', value: 'Q4' }];
    stateOptions = [{ label: 'All', value: 'All' },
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
    { label: 'Andaman and Nicobar Islands', value: 'Andaman and Nicobar Islands' },
    { label: 'Chandigarh', value: 'Chandigarh' },
    { label: 'Dadra and Nagar Haveli and Daman and Diu', value: 'Dadra and Nagar Haveli and Daman and Diu' },
    { label: 'Lakshadweep', value: 'Lakshadweep' },
    { label: 'Delhi', value: 'Delhi' },
    { label: 'Puducherry', value: 'Puducherry' },
    { label: 'Ladakh', value: 'Ladakh' },
    { label: 'Jammu and Kashmir', value: 'Jammu and Kashmir' }
    ];
    // Modal State
    @track showModal = false;
    @track modalTitle = '';
    @track modalType = '';
    @track modalData = [];
    @track inout = true;
    @track isImageModalFromDetail = false;  // Track if image modal was opened from detail modal
    connectedCallback() {
        this.fetchAccesInformation();//Added by Saaim
        this.fetchFilter();
        this.fetchData();
    }
    selectedQuarters = [];
    currentValue;

    quarterOptions = [
        { label: 'Q1', value: 'Q1' },
        { label: 'Q2', value: 'Q2' },
        { label: 'Q3', value: 'Q3' },
        { label: 'Q4', value: 'Q4' }
    ];

    get hasSelectedQuarters() {
        return this.selectedQuarterValues.length > 0;
    }
    get filteredQuarterList() {
        if (!this.selectedQuarterValues || this.selectedQuarterValues.length === 0) {
            return [];
        }
        return this.quarterList.filter(col => {
            return this.selectedQuarterValues.some(selected =>
                col.field.toLowerCase().startsWith(selected.toLowerCase())
            );
        });
    }

    get filteredMonthList() {
        if (!this.selectedMonthValues || this.selectedMonthValues.length === 0) {
            return [];
        }
        return this.monthList.filter(col => {
            return this.selectedMonthValues.some(selected =>
                col.field.toLowerCase().startsWith(selected.toLowerCase())
            );
        });
    }

    /* Quarter selections */
    @track selectedQuarterValues = ['Q1', 'Q2', 'Q3', 'Q4'];

    // Quarter dropdown options (excludes already-selected quarters)
    get availableOptions() {
        return this.quarterOptions.filter(opt => !this.selectedQuarterValues.includes(opt.value));
    }

    // Quarter pills
    get selectedQuarterPills() {
        return this.quarterOptions
            .filter(opt => this.selectedQuarterValues.includes(opt.value))
            .map(opt => ({ label: opt.label, name: opt.value }));
    }

    /* Month selections */
    monthOptions = [
        { label: 'Jan', value: 'jan' }, { label: 'Feb', value: 'feb' },
        { label: 'Mar', value: 'mar' }, { label: 'Apr', value: 'apr' },
        { label: 'May', value: 'may' }, { label: 'Jun', value: 'jun' },
        { label: 'Jul', value: 'jul' }, { label: 'Aug', value: 'aug' },
        { label: 'Sep', value: 'sep' }, { label: 'Oct', value: 'oct' },
        { label: 'Nov', value: 'nov' }, { label: 'Dec', value: 'dec' }
    ];

    // Default to the current calendar month (jan=0 offset, fiscal year starts Apr)
    @track selectedMonthValues = [['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'][new Date().getMonth()]];

    // Month dropdown options (excludes already-selected months)
    get availableMonthOptions() {
        return this.monthOptions.filter(opt => !this.selectedMonthValues.includes(opt.value));
    }

    // Month pills
    get selectedMonthPills() {
        return this.monthOptions
            .filter(opt => this.selectedMonthValues.includes(opt.value))
            .map(opt => ({ label: opt.label, name: opt.value }));
    }

    currentUserDepartment = [];
    dataOfRolesToShow = [];
    currentUserProfile;
    ownerId;
    //Method added by Saaim
    fetchAccesInformation() {
        fetchCurrentUserInformation()
            .then(result => {
                this.currentUserDepartment = result.currentUserDepartment;
                this.dataOfRolesToShow = result.dataOfRoleToShow;
                this.currentUserProfile = result.profileName;
                this.ownerId = result.ownerId;
                console.log('Current User Department ', this.currentUserDepartment);
                console.log('Data of Role to Show ', this.dataOfRolesToShow);
            })
            .catch(err => {
                console.log('Error while getting current user acces information');
            })
    }

    dashboardDataForDisplay = [];
    handleQuarterChange(event) {
        const selectedValue = event.detail.value;
        if (selectedValue) {
            // Add to selected list
            this.selectedQuarterValues = [...this.selectedQuarterValues, selectedValue];
            this.rerenderBasedOnQuarter();

        }
    }

    rerenderBasedOnQuarter() {
        const selectedQuarters = this.selectedQuarterValues.map(q => parseInt(q.replace('Q', '')));
        if (this.dashboardData) {
            const _rows = [];
            for (const row of this.dashboardData) {

                const selectedQuarterDatas = [];
                if (row.wrapQtr) {
                    for (const quarterElem of row.wrapQtr) {
                        if (quarterElem.hasOwnProperty('key') && selectedQuarters.includes(parseInt(quarterElem.key) + 1)) selectedQuarterDatas.push(quarterElem)
                    }
                }
                _rows.push({
                    ...row,
                    wrapQtr: selectedQuarterDatas
                })
            }
            this.dashboardDataForDisplay = _rows;
        }
    }

    // Month abbreviation → calendar month index (Apex stores month() - 1)
    static MONTH_KEY_MAP = { apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11, jan: 0, feb: 1, mar: 2 };

    rerenderBasedOnMonth() {
        const selectedIndices = this.selectedMonthValues.map(m => SalesDashboard.MONTH_KEY_MAP[m]);
        if (this.dashboardData) {
            const _rows = [];
            for (const row of this.dashboardData) {
                const filteredWrapMnt = [];
                if (row.wrapMnt) {
                    for (const monthElem of row.wrapMnt) {
                        if (monthElem.hasOwnProperty('key') && selectedIndices.includes(parseInt(monthElem.key))) {
                            filteredWrapMnt.push(monthElem);
                        }
                    }
                }
                // Sort by calendar month order (Jan=0 … Dec=11) to match MONTHS constant header order
                filteredWrapMnt.sort((a, b) => parseInt(a.key) - parseInt(b.key));
                _rows.push({ ...row, wrapMnt: filteredWrapMnt });
            }
            this.dashboardDataForDisplay = _rows;
        }
    }

    handleRemoveQuarterPill(event) {
        const valueToRemove = event.detail.item.name;
        this.selectedQuarterValues = this.selectedQuarterValues.filter(val => val !== valueToRemove);
        this.rerenderBasedOnQuarter();
    }

    handleMonthChange(event) {
        const selectedValue = event.detail.value;
        if (selectedValue && !this.selectedMonthValues.includes(selectedValue)) {
            this.selectedMonthValues = [...this.selectedMonthValues, selectedValue];
            this.rerenderBasedOnMonth();
        }
    }

    handleRemoveMonthPill(event) {
        const valueToRemove = event.detail.item.name;
        this.selectedMonthValues = this.selectedMonthValues.filter(val => val !== valueToRemove);
        this.rerenderBasedOnMonth();
    }

    handleClearDate() {
        this.filters = { ...this.filters, date: '' };
        this.fetchData();
    }

    handleSelectQuarter(event) {
        const selectedQuarter = event.detail.value;
    }

    handleRemove(event) {
        const value = event.target.name;

        //  NEW array reference
        this.selectedQuarters = this.selectedQuarters.filter(
            q => q.value !== value
        );
    }
    // handleQtrChange(event) {
    //     const field = event.target.name;
    //     this.filters[field] = event.detail.value;
    //     this.fetchData();
    // }

    handleFilterChange(event) {
        const field = event.target.name;
        this.filters[field] = event.detail.value;
        this.fetchData(); // Debounce recommended for inputs in production
    }

    handleToggleView(event) {
        this.isQuarterView = event.target.checked;
        if (this.isQuarterView) {
            this.rerenderBasedOnQuarter();
        } else {
            this.rerenderBasedOnMonth();
        }
    }
    fetchFilter() {

        getFilter()
            .then(data => {
                if (data && data.departmentlst) {
                    // Transform the string list into label/value pairs
                    const options = data.departmentlst.map(dept => {
                        return { label: dept, value: dept };
                    });

                    // Spread the new options into the existing array (preserving 'All')
                    this.deptOptions = [
                        { label: 'All', value: 'All' },
                        ...options
                    ];

                }
                console.log(data);

                //
                if (data && data.cmpnyCodelst) {
                    // Transform the string list into label/value pairs
                    const options = data.cmpnyCodelst.map(dept => {
                        return { label: dept, value: dept };
                    });

                    // Spread the new options into the existing array (preserving 'All')
                    this.companyOptions = [
                        { label: 'All', value: 'All' },
                        ...options
                    ];

                }
                console.log(data);
                if (data && data.designationlst) {
                    // Transform the string list into label/value pairs
                    const optionsdsg = data.designationlst.map(dept => {
                        return { label: dept, value: dept };
                    });
                    this.desigOptions = [
                        { label: 'All', value: 'All' },
                        ...optionsdsg
                    ];
                }
                console.log('*****');
                console.log(data);
                if (this.currentUserDepartment.length > 0 && this.currentUserProfile != 'System Administrator' && this.currentUserProfile != 'System Admin') {
                    this.deptOptions = [{ label: 'All', value: 'All' }];

                    this.currentUserDepartment.forEach(item => {
                        this.deptOptions.push({ label: item, value: item })
                    })
                }

            })
            .catch(error => {
                console.error('Error fetching filter data', error);

            });
    }
    // Tracking state
    currentSortColumn = '';
    isAscending = true;

    // Mobile sort options
    sortFieldOptions = [
        { label: 'Emp No', value: 'empNo' },
        { label: 'Name', value: 'name' },
        { label: 'Department', value: 'department' },
        { label: 'Designation', value: 'designation' },
        { label: 'Reporting Manager', value: 'reportingManager' },
        { label: 'Today Clock In', value: 'todayClockIn' },
        { label: 'Today Clock Out', value: 'todayClockOut' },
        { label: 'Attendance Status', value: 'attendanceStatus' },
        { label: 'Today Route Visit', value: 'todayRouteVisit' },
        { label: 'Monthly Attendance', value: 'monthlyAttendance' },
        { label: 'Month Route Visit', value: 'monthsRouteVisit' },
        { label: 'Target Activity', value: 'targetActivity' },
        { label: 'Monthly Achievement', value: 'monthlyAchievement' },
        { label: 'FY Target', value: 'fyTarget' },
        { label: 'FY Sales', value: 'fySales' }
    ];

    sortDirectionOptions = [
        { label: 'Ascending', value: true },
        { label: 'Descending', value: false }
    ];

    handleSort(event) {
        // 1. Get field name from HTML attribute
        const fieldName = event.currentTarget.dataset.field;

        // 2. Logic: If clicking same column, flip direction. If new column, default to ASC.
        if (this.currentSortColumn === fieldName) {
            this.isAscending = !this.isAscending;
        } else {
            this.isAscending = true;
            this.currentSortColumn = fieldName;
        }

        // 3. Clone data (needed if data is from @wire)
        let data = [...this.dashboardDataForDisplay];

        // 4. Sort function
        data.sort((a, b) => {
            let valA = a[fieldName] ? a[fieldName] : '';
            let valB = b[fieldName] ? b[fieldName] : '';

            // Handle Strings specifically
            if (typeof valA === 'string') {
                valA = valA.toLowerCase();
                valB = valB.toLowerCase();
            }

            if (valA < valB) {
                return this.isAscending ? -1 : 1;
            }
            if (valA > valB) {
                return this.isAscending ? 1 : -1;
            }
            return 0;
        });

        // 5. Update the UI
        this.dashboardDataForDisplay = data;
    }

    // Mobile sort change handler
    handleMobileSortChange(event) {
        const fieldName = event.detail.value;

        // If clicking same column, flip direction. If new column, default to ASC.
        if (this.currentSortColumn === fieldName) {
            this.isAscending = !this.isAscending;
        } else {
            this.isAscending = true;
            this.currentSortColumn = fieldName;
        }

        this.performSort(fieldName, this.isAscending);
    }

    // Mobile sort direction change handler
    handleMobileSortDirectionChange(event) {
        this.isAscending = event.detail.value === 'true' || event.detail.value === true;
        if (this.currentSortColumn) {
            this.performSort(this.currentSortColumn, this.isAscending);
        }
    }

    // Common sort logic
    performSort(fieldName, ascending) {
        let data = [...this.dashboardDataForDisplay];

        data.sort((a, b) => {
            let valA = a[fieldName] ? a[fieldName] : '';
            let valB = b[fieldName] ? b[fieldName] : '';

            // Handle Strings
            if (typeof valA === 'string') {
                valA = valA.toLowerCase();
                valB = valB.toLowerCase();
            }

            if (valA < valB) {
                return ascending ? -1 : 1;
            }
            if (valA > valB) {
                return ascending ? 1 : -1;
            }
            return 0;
        });

        this.dashboardDataForDisplay = data;
    }

    handleClick_totalDistanceCovered(event) {
        const userId = event.target.dataset.userId;


    }

    fetchData() {
        console.log('fetchdata called');
        console.log('this.filters strigified', JSON.stringify(this.filters));
        this.isLoading = true;
        getDashboardDatatableData({ filters: this.filters })
            .then(data => {
                if (this.currentUserProfile == 'System Administrator' || this.currentUserProfile == 'System Admin') {
                    // this.dashboardData = data;
                    // this.dashboardDataForDisplay = data;
                    // console.log(269, JSON.stringify(data));
                    // console.log('this.filters', this.filters);
                    // this.isLoading = false;
                    const filteredData = data.filter(item =>
                        this.dataOfRolesToShow && this.dataOfRolesToShow.includes(item.profileName)
                    )
                    this.dashboardData = filteredData;
                    this.dashboardDataForDisplay = filteredData;
                    console.log(269, JSON.stringify(filteredData));
                    console.log('this.filters', this.filters);
                    this.isLoading = false;
                }
                else if (this.currentUserProfile == 'Sales Officer') {
                    const filteredData = data.filter(item =>
                        this.dataOfRolesToShow && this.dataOfRolesToShow.includes(item.profileName)
                    ).filter(item =>
                        this.currentUserDepartment && this.currentUserDepartment.some(dept => {
                            const deptLower = dept.toLowerCase();
                            const matchesDepartment = deptLower === item.department?.toLowerCase();
                            const matchesAdditional = Array.isArray(item.additionalDepartments) &&
                                item.additionalDepartments.some(addDept =>
                                    deptLower === addDept?.toLowerCase()
                                );
                            return matchesDepartment || matchesAdditional;
                        })
                    )
                    // ).filter(item => item.id == this.ownerId);
                    this.dashboardData = filteredData;
                    this.dashboardDataForDisplay = filteredData;
                    console.log(269, JSON.stringify(filteredData));
                    console.log('this.filters', this.filters);
                    this.isLoading = false;
                }
                else {
                    const filteredData = data.filter(item =>
                        this.dataOfRolesToShow && this.dataOfRolesToShow.includes(item.profileName)
                    ).filter(item =>
                        this.currentUserDepartment && this.currentUserDepartment.some(dept => {
                            const deptLower = dept.toLowerCase();
                            const matchesDepartment = deptLower === item.department?.toLowerCase();
                            const matchesAdditional = Array.isArray(item.additionalDepartments) &&
                                item.additionalDepartments.some(addDept =>
                                    deptLower === addDept?.toLowerCase()
                                );
                            return matchesDepartment || matchesAdditional;
                        })
                    );
                    this.dashboardData = filteredData;
                    this.dashboardDataForDisplay = filteredData;
                    console.log(269, JSON.stringify(filteredData));
                    console.log('this.filters', JSON.stringify(this.filters));
                    this.isLoading = false;
                }
                // Apply month/quarter filter after data loads
                if (this.isQuarterView) {
                    this.rerenderBasedOnQuarter();
                } else {
                    this.rerenderBasedOnMonth();
                }
            })
            .catch(error => {
                console.error('Error fetching dashboard data', error.toString());
                this.isLoading = false;
            });
    }

    handleOpenPopup(event) {
        event.preventDefault();
        const userId = event.target.dataset.id;
        const type = event.target.dataset.type;
        const title = event.target.dataset.title;
        const inOut = event.target.dataset.inout;

        this.modalTitle = title;
        this.modalType = type;
        this.showModal = true;
        this.inout = event.currentTarget.dataset.inout === 'in' ? true : false;;
        // Fetch specific details
        getPopUpData({ userId: userId, type: type, dateFilter: this.filters.date, inOut: inOut })
            .then(data => {
                console.log('data', data)
                this.modalData = data;
            })
            .catch(error => {
                console.error('Error fetching popup data', error);
                this.modalData = [];
            });
    }

    handleCloseModal() {
        this.showModal = false;
        this.modalData = [];

        // Restore detailModal if image modal was opened from it
        if (this.isImageModalFromDetail) {
            this.detailModal.isVisible = true;
            this.isImageModalFromDetail = false;
        }
    }

    handleDownload() {
        // CSV Generation Logic since SheetJS is missing
        let csvContent = "data:text/csv;charset=utf-8,";

        // Headers
        const headers = ['Emp No', 'Name', 'Department', 'Manager', 'Designation', 'Check In', 'Check Out', 'Status', 'Monthly Att.', 'Visits', 'Target', 'Achievement'];
        csvContent += headers.join(",") + "\n";

        // Rows
        this.dashboardData.forEach(row => {
            const rowData = [
                row.empNo, row.name, row.department, row.reportingManager, row.designation,
                row.todayClockIn, row.todayClockOut, row.attendanceStatus,
                row.monthlyAttendance, row.monthsRouteVisit, row.targetActivity, row.monthlyAchievement
            ];
            // Escape commas if needed
            csvContent += rowData.map(e => `"${e || ''}"`).join(",") + "\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Sales_Dashboard_${this.filters.date}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // detail modal
    @track detailModal = {
        isVisible: false,
        isLoading: false,
        title: '',
        columns: [],
        data: []
    }

    // ***** NEW: Beat Store Modal *****
    @track beatStoreModal = {
        isVisible: false,
        isLoading: false,
        title: '',
        columns: [],
        data: []
    }

    async handleClick_MonthlyAttendance(event) {
        try {
            const rowIndex = event.target.dataset.index;

            const rowDetail = this.dashboardDataForDisplay[rowIndex];

            this.detailModal.title = 'Monthly Attendance (' + rowDetail.name + ')';
            this.detailModal.errorMessage = null;
            this.detailModal.data = [];
            this.detailModal.isVisible = true
            // columns
            this.detailModal.columns = [
                { label: 'SAP Id', fieldName: 'User__r__EMP_ID__c', type: 'text', sortable: false, initialWidth: 100 },
                { label: 'Employee Name', fieldName: 'User__r__Name', type: 'text', sortable: false, },
                {
                    label: 'Check In', fieldName: 'Start_Time__c', type: 'date', sortable: false,
                    typeAttributes: {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: true
                    }
                },
                // { label: 'Agenda', wrapText: true, fieldName: 'Agenda', type: 'text', sortable: false, initialWidth: 200 },
                {
                    label: 'Check Out', fieldName: 'End_Time__c', type: 'date', sortable: false,
                    typeAttributes: {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: true
                    }
                },
                // { label: 'DSR Remark', wrapText: true, fieldName: 'StatusRemarks', type: 'text', sortable: false, initialWidth: 150 },
                {
                    label: 'Check In Location', fieldName: 'checkIn__LINK', type: 'url', sortable: false,
                    typeAttributes: {
                        label: {
                            fieldName: 'checkIn__LABEL'
                        },
                        target: '_self'
                    }
                },
                { label: 'Activity', fieldName: 'Status__c', type: 'text', sortable: false, },
            ];

            this.detailModal.isLoading = true;
            const response = await getMonthlyAttendanceApex({
                args: {
                    userId: rowDetail.userId,
                    startDate: this.filters.date
                }
            });

            if (response.status == 200) {
                this.detailModal.errorMessage = null;
                for (const row of response.data) {
                    row.User__r__EMP_ID__c = row.User__c ? row.User__r.EMP_ID__c : '';
                    row.User__r__Name = row.User__c ? row.User__r.Name : '';
                    if (row.In_latitude__c && row.In_longitude__c) {
                        row.checkIn__LINK = `https://www.google.com/maps/place/${row.In_latitude__c}%2C${row.In_longitude__c}`;
                        row.checkIn__LABEL = 'Open';
                    }
                }
                this.detailModal.data = response.data;
            } else if (response.status == 404) {
                this.detailModal.errorMessage = 'No records to display';
            } else if (response.message) {
                this.detailModal.errorMessage = response.message;
            }

            console.log(response);
        } catch (err) {
            console.log(err, err.toString());
        }
        this.detailModal.isLoading = false;
    }

    detailModal__close() {
        this.detailModal.isVisible = false;
        this.beatStoreModal.isVisible = false;

    }

    // ***** NEW: Beat Store Modal Close *****
    beatStoreModal__close() {
        this.beatStoreModal.isVisible = false;
    }



    async handleClick_TodayRouteVisit(event) {
        try {
            const rowIndex = event.target.dataset.index;
            const rowDetail = this.dashboardDataForDisplay[rowIndex];

            console.log(rowDetail);
            this.detailModal.title = 'Today Route Visit (' + rowDetail.name + ')';
            this.detailModal.errorMessage = null;
            this.detailModal.data = [];
            this.detailModal.isVisible = true

            this.detailModal.columns = [
                { label: 'Employee Name', wrapText: true, fieldName: 'userName', type: 'text', sortable: false, initialWidth: 100 },
                { label: 'SAP Id', wrapText: true, fieldName: 'EMP_ID__c', type: 'text', sortable: false, initialWidth: 100 },
                { label: 'Designation', wrapText: true, fieldName: 'Designation', type: 'text', sortable: false, initialWidth: 100 },
                { label: 'Today Route Code', wrapText: true, fieldName: 'RouteCode', type: 'text', sortable: false, initialWidth: 100 },
                { label: 'Today Route Name', wrapText: true, fieldName: 'RouteName', type: 'text', sortable: false, initialWidth: 100 },
                {
                    label: 'Visit Time', fieldName: 'VisitTime', type: 'date', sortable: false,
                    typeAttributes: {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    },
                    initialWidth: 100, wrapText: true
                },
                { label: 'Agenda', wrapText: true, fieldName: 'Agenda', type: 'text', sortable: false, initialWidth: 200 },
                {
                    label: 'Route Check In', fieldName: 'RouteCheckIn', type: 'date', sortable: false,
                    typeAttributes: {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    },
                    initialWidth: 100, wrapText: true
                },
                {
                    label: 'Route Check Out', fieldName: 'RouteCheckOut', type: 'date', sortable: false,
                    typeAttributes: {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    },
                    initialWidth: 100, wrapText: true
                },

                // ===== FIX 1: Replace single RouteMap with RouteMapCheckIn and RouteMapCheckOut =====
                //Removing below two columns on 09/03/2026
                // {
                //     label: 'Route Map Check In',
                //     fieldName: 'RouteMapCheckIn',
                //     type: 'url',
                //     sortable: false,
                //     typeAttributes: {
                //         label: 'View',
                //         target: '_blank'
                //     },
                //     initialWidth: 130, wrapText: true
                // },
                // {
                //     label: 'Route Map Check Out',
                //     fieldName: 'RouteMapCheckOut',
                //     type: 'url',
                //     sortable: false,
                //     typeAttributes: {
                //         label: 'View',
                //         target: '_blank'
                //     },
                //     initialWidth: 140, wrapText: true
                // },
                // ===== END FIX 1 =====
                { label: 'Visit Type', wrapText: true, fieldName: 'Remark', type: 'text', sortable: false, initialWidth: 150 },
                { label: 'Visit Outcome', fieldName: 'Reason', type: 'text', wrapText: true, sortable: false, initialWidth: 200 },
                {
                    label: 'Activity Count',
                    fieldName: 'AchievementCount',
                    type: 'text',
                    sortable: false,
                    typeAttributes: {
                        label: { fieldName: 'AchievementCount' },
                        name: 'view_achievement_details',
                        variant: 'base'
                    },
                    initialWidth: 150, wrapText: true
                },
                {
                    label: 'Activity Name',
                    fieldName: 'AchievementDetails',
                    type: 'text',
                    sortable: false,
                    initialWidth: 150, wrapText: true
                },
                { label: 'DSR Remark', wrapText: true, fieldName: 'dsrRemarks', type: 'text', sortable: false, initialWidth: 150 },
                { label: 'Monthly Route', wrapText: true, fieldName: 'RouteName', type: 'text', sortable: false, initialWidth: 150 },

                {
                    label: 'Target Activity',
                    fieldName: 'TargetActivity',
                    type: 'text',
                    sortable: false,
                    initialWidth: 100, wrapText: true
                },
                {
                    label: 'Monthly Site Assign',
                    wrapText: true,
                    fieldName: 'MonthlySiteAssign',
                    type: 'button',
                    sortable: false,
                    typeAttributes: {
                        label: { fieldName: 'MonthlySiteAssign' },
                        name: 'monthly_site_assign',
                        variant: 'base'
                    },
                    initialWidth: 100
                },
                { label: 'Today Site Assign', wrapText: true, fieldName: 'TodaySiteAssign', type: 'text', sortable: false, initialWidth: 200 },
                { label: 'Monthly attendance', wrapText: true, fieldName: 'MonthlyAttendance', type: 'text', sortable: false, initialWidth: 200 },
                {
                    label: 'Last Capture Image',
                    wrapText: true,
                    fieldName: 'lastCaptureImage',
                    type: 'button',
                    sortable: false,
                    typeAttributes: {
                        label: 'View Image',
                        name: 'view_last_capture_image',
                        variant: 'base'
                    },
                    initialWidth: 200
                }
                // { label: 'Total Distance', wrapText: true, fieldName: 'TotalDistance', type: 'text', sortable: false, initialWidth: 200 },
            ];

            console.log('Data Response ---- ', JSON.stringify(this.detailModal.columns))

            this.detailModal.isLoading = true;
            const response = await getTodayVisits({
                args: {
                    userId: rowDetail.userId,
                    startDate: this.filters.date
                }
            });

            if (response.status == 200) {
                this.detailModal.errorMessage = null;
                console.log(response.data);
                this.detailModal.data = response.data;
            } else if (response.status == 404) {
                this.detailModal.errorMessage = 'No records to display';
            } else if (response.message) {
                this.detailModal.errorMessage = response.message;
            }

            console.log(response);
        } catch (err) {
            console.log(err, err.toString());
        }
        this.detailModal.isLoading = false;
    }

    // Handle Row Action
    handleRowAction(event) {
        const actionName = event.detail.action.name;
        const row = event.detail.row;

        if (actionName === 'monthly_site_assign') {
            this.monthlysiteassignModal(row);
        } else if (actionName === 'view_achievement_details') {
            this.showAchievementDetails(row);
        } else if (actionName === 'view_last_capture_image') {
            this.showLastCaptureImage(row);
        } else if (actionName === 'route_checkout') {
            console.log('Route check out called ');
            // Call your popup with the row data
            // this.showCheckOutModal(row);// this is not getting called kept it for future use
        }
    }
    showCheckOutModal(row) {
        // Mark that image modal is being opened from detail modal
        this.isImageModalFromDetail = true;

        // Close detail modal first to avoid stacking
        this.detailModal.isVisible = false;

        // Fetch checkout image data
        const userId = row.userId;
        const checkOutDate = this.filters.date;

        getPopUpData({ userId: userId, type: 'AttendanceLog', dateFilter: checkOutDate, inOut: 'out' })
            .then(data => {
                console.log('Checkout data:', data);
                this.modalTitle = 'Route Check Out';
                this.modalType = 'AttendanceLog';  // Use AttendanceLog to show images
                this.modalData = data;  // This will have imageUrlout
                this.inout = false;  // Show checkout image, not checkin
                this.showModal = true;
            })
            .catch(error => {
                console.error('Error fetching checkout data', error);
                this.modalData = [];
            });
    }

    async showLastCaptureImage(row) {
        try {
            // Mark that image modal is being opened from detail modal
            this.isImageModalFromDetail = true;

            // Close detail modal first to avoid stacking
            this.detailModal.isVisible = false;

            console.log('Fetching Last Capture Image for Visit:', row.VisitId);

            const response = await getLastCaptureImage({
                visitId: row.VisitId
            });
            console.log('Last captured image is ', response);

            if (response.status === 200) {
                // Display image in modal using AttendanceLog type
                this.modalTitle = 'Last Capture Image - ' + row.RouteName;
                this.modalType = 'AttendanceLog';
                this.inout = true;  // Show check-in image
                this.modalData = [{
                    id: row.VisitId,
                    title: row.RouteName,
                    imageUrlin: response.imageUrl,  // Use imageUrlin for the image
                    attachmentName: response.attachmentName,
                    contentType: response.contentType
                }];
                this.showModal = true;
                console.log('Image loaded successfully:', response.imageUrl);
            } else if (response.status === 404) {
                alert('No Last Capture image found for this visit');
            } else {
                alert('Error: ' + response.message);
            }
        } catch (err) {
            console.error('Error loading last capture image:', err);
            alert('Error loading image: ' + err.message);
        }
    }

    // Show Achievement Details Modal
    showAchievementDetails(row) {
        this.achievementModal = {
            title: 'Achievement Details - ' + row.userName,
            isVisible: true,
            data: row.AchievementDetails || 'No achievement details available'
        };
    }

    // Show Beat Stores Modal for Total Route Visit
    monthlysiteassignModal(visitRow) {
        this.beatStoreModal.title = 'Monthly Route Visit (' + visitRow.name + ')';
        this.beatStoreModal.errorMessage = null;
        this.beatStoreModal.isVisible = true;
        this.beatStoreModal.data = [];
        this.handleClick_MonthlyRouteVisit(visitRow);
    }

    async handleClick_MonthlyRouteVisit(event) {
        try {
            console.log(event);
            const rowIndex = this.beatStoreModal.isVisible ? 0 : event.target.dataset.index;

            const rowDetail = this.beatStoreModal.isVisible ? event : this.dashboardDataForDisplay[rowIndex];

            this.detailModal.title = 'Monthly Route Visit (' + rowDetail.name + ')';
            this.detailModal.errorMessage = null;
            if (!this.beatStoreModal.isVisible) {
                this.detailModal.data = [];
            }
            this.detailModal.isVisible = true;

            const coloumnsModal = [
                { label: 'SAP ID', wrapText: true, fieldName: 'EMP_ID__c', type: 'text', sortable: false, initialWidth: 150 },
                { label: 'Employee Name', wrapText: true, fieldName: 'userName', type: 'text', sortable: false, initialWidth: 150 },
                {
                    label: 'Plan Date', fieldName: 'Visit_Date__c', type: 'date', sortable: false,
                    typeAttributes: {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                    },
                    initialWidth: 120, wrapText: true
                },
                { label: 'Route Code', wrapText: true, fieldName: 'RouteCode', type: 'text', sortable: false, initialWidth: 120 },
                { label: 'Route Name', wrapText: true, fieldName: 'RouteName', type: 'text', sortable: false, initialWidth: 150 },
                { label: 'Agenda', wrapText: true, fieldName: 'Agenda', type: 'text', sortable: false, initialWidth: 200 },
                { label: 'DSR Reason', wrapText: true, fieldName: 'DSRReason', type: 'text', sortable: false, initialWidth: 150 },
                {
                    label: 'Check In', fieldName: 'CheckIn', type: 'date', sortable: false,
                    typeAttributes: {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    },
                    initialWidth: 150, wrapText: true
                },
                {
                    label: 'Check Out', fieldName: 'CheckOut', type: 'date', sortable: false,
                    typeAttributes: {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    },
                    initialWidth: 150, wrapText: true
                },
                {
                    label: 'Route Status',
                    fieldName: 'RouteStatus',
                    type: 'text',
                    sortable: false,
                    initialWidth: 120, wrapText: true,
                    cellAttributes: {
                        class: { fieldName: 'statusClass' }
                    }
                },
                { label: 'Reason', fieldName: 'Reason', type: 'text', wrapText: true, sortable: false, initialWidth: 200 }
            ];
            if (this.beatStoreModal.isVisible) {
                this.beatStoreModal.columns = coloumnsModal;
                this.beatStoreModal.isLoading = true;
            }
            else {
                this.detailModal.columns = coloumnsModal;
            }
            this.detailModal.isLoading = true;
            const response = await getMonthlyVisitsApex({
                args: {
                    userId: rowDetail.userId,
                    startDate: this.filters.date
                }
            });

            if (response.status == 200) {
                this.detailModal.errorMessage = null;
                this.beatStoreModal.errorMessage = null;
                console.log('Monthly Visit Response:', response.data);
                const dataModal = response.data.map(record => {
                    if (record.Reason) {
                        record.Reason = record.Reason.replace(/<br\/>/g, '\n');
                    }
                    return {
                        ...record,
                        statusClass: record.RouteStatus === 'Completed'
                            ? 'slds-text-color_success'
                            : (record.RouteStatus === 'In Progress'
                                ? 'slds-text-color_warning'
                                : 'slds-text-color_error')
                    };
                });
                if (this.beatStoreModal.isVisible) {
                    this.beatStoreModal.data = dataModal;
                }
                else {
                    this.detailModal.data = dataModal;
                }
            } else if (response.status == 404) {
                this.beatStoreModal.data = [];
                this.beatStoreModal.errorMessage = 'No records to display';
                this.detailModal.errorMessage = 'No records to display';
            } else if (response.message) {
                this.detailModal.errorMessage = response.message;
                this.beatStoreModal.errorMessage = response.message;
            }

            console.log(response);
        } catch (err) {
            console.log(err, err.toString());
        }
        this.detailModal.isLoading = false;
        this.beatStoreModal.isLoading = false;
    }
    async handleClick_TargetActvity(event) {
        try {
            const rowIndex = event.target.dataset.index;

            const rowDetail = this.dashboardDataForDisplay[rowIndex];

            this.detailModal.title = 'Target Activity (' + rowDetail.name + ')';
            this.detailModal.errorMessage = null;
            this.detailModal.data = [];
            this.detailModal.isVisible = true
            // columns
            this.detailModal.columns = [
                { label: 'SAP Id', wrapText: true, fieldName: 'sapID', type: 'text', sortable: false, initialWidth: 100 },
                { label: 'Employee Name', wrapText: true, fieldName: 'username', type: 'text', sortable: false, },
                { label: 'Activity', wrapText: true, fieldName: 'category', type: 'text', sortable: false, },
                { label: 'Target (in qty)', wrapText: true, fieldName: 'targetQuantity', type: 'text', sortable: false, },
                { label: 'Target (in Lakhs)', wrapText: true, fieldName: 'targetValue', type: 'text', sortable: false, },
                { label: 'Achieved (Month)', wrapText: true, fieldName: 'AchievedMonth', type: 'text', sortable: false, },
                { label: 'Target (Q1)', wrapText: true, fieldName: 'Q1_Target', type: 'text', sortable: false, },
                { label: 'Achieved (Q1)', wrapText: true, fieldName: 'Q1_Achieved', type: 'text', sortable: false, },
                { label: 'Target (Q2)', wrapText: true, fieldName: 'Q2_Target', type: 'text', sortable: false, },
                { label: 'Achieved (Q2)', wrapText: true, fieldName: 'Q2_Achieved', type: 'text', sortable: false, },
                { label: 'Target (Q3)', wrapText: true, fieldName: 'Q3_Target', type: 'text', sortable: false, },
                { label: 'Achieved (Q3)', wrapText: true, fieldName: 'Q3_Achieved', type: 'text', sortable: false, },
                { label: 'Target (Q4)', wrapText: true, fieldName: 'Q4_Target', type: 'text', sortable: false, },
                { label: 'Achieved (Q4)', wrapText: true, fieldName: 'Q4_Achieved', type: 'text', sortable: false, },
                { label: 'Target (Year)', wrapText: true, fieldName: 'totalTarget', type: 'text', sortable: false, },
                { label: 'Achieved (Year)', wrapText: true, fieldName: 'TotalAchieved', type: 'text', sortable: false, },
            ];

            this.detailModal.isLoading = true;
            const response = await getTargetActivity({
                args: {
                    userId: rowDetail.userId,
                    startDate: this.filters.date
                }
            });
            this.detailModal.isLoading = false;

            if (response.status == 200) {
                this.detailModal.errorMessage = null;
                for (const row of response.data) {
                    row.User__r__EMP_ID__c = row.User__c ? row.User__r.EMP_ID__c : '';
                    row.User__r__Name = row.User__c ? row.User__r.Name : '';
                    if (row.In_latitude__c && row.In_longitude__c) {
                        row.checkIn__LINK = `https://www.google.com/maps/place/${row.In_latitude__c}%2C${row.In_longitude__c}`;
                        row.checkIn__LABEL = 'Open';
                    }
                }
                this.detailModal.data = response.data;
            } else if (response.status == 404) {
                this.detailModal.errorMessage = 'No records to display';
            } else if (response.message) {
                this.detailModal.errorMessage = response.message;
            }

            console.log(response);
        } catch (err) {
            console.log(err, err.toString());
        }
        this.detailModal.isLoading = false;
    }

    async handleClick_EmployeeDetails(event) {
        try {
            event.preventDefault();
            const rowIndex = event.target.dataset.index;
            const rowDetail = this.dashboardDataForDisplay[rowIndex];

            // Update title to show this is a team/subordinates view
            this.detailModal.title = 'Team Performance Details - ' + rowDetail.name + ' (Manager)';
            this.detailModal.errorMessage = null;
            this.detailModal.data = [];
            this.detailModal.isVisible = true;

            // Define columns for employee performance details
            this.detailModal.columns = [
                { label: 'Emp No', fieldName: 'empNo', type: 'text', sortable: true, initialWidth: 100 },
                { label: 'Name', fieldName: 'name', type: 'text', sortable: true, initialWidth: 150 },
                { label: 'Department', fieldName: 'department', type: 'text', sortable: true, initialWidth: 150 },
                { label: 'Designation', fieldName: 'designation', type: 'text', sortable: true, initialWidth: 150 },
                { label: 'Achieved (Month)', fieldName: 'achievedMonth', type: 'number', sortable: true, initialWidth: 130 },
                { label: 'Target (Month)', fieldName: 'targetMonth', type: 'number', sortable: true, initialWidth: 130 },
                { label: 'Achieved (Q1)', fieldName: 'achievedQ1', type: 'number', sortable: false, initialWidth: 120 },
                { label: 'Target (Q1)', fieldName: 'targetQ1', type: 'number', sortable: false, initialWidth: 120 },
                { label: 'Achieved (Q2)', fieldName: 'achievedQ2', type: 'number', sortable: false, initialWidth: 120 },
                { label: 'Target (Q2)', fieldName: 'targetQ2', type: 'number', sortable: false, initialWidth: 120 },
                { label: 'Achieved (Q3)', fieldName: 'achievedQ3', type: 'number', sortable: false, initialWidth: 120 },
                { label: 'Target (Q3)', fieldName: 'targetQ3', type: 'number', sortable: false, initialWidth: 120 },
                { label: 'Achieved (Q4)', fieldName: 'achievedQ4', type: 'number', sortable: false, initialWidth: 120 },
                { label: 'Target (Q4)', fieldName: 'targetQ4', type: 'number', sortable: false, initialWidth: 120 },
                { label: 'Achieved (Year)', fieldName: 'achievedYear', type: 'number', sortable: false, initialWidth: 130 },
                { label: 'Target (Year)', fieldName: 'targetYear', type: 'number', sortable: false, initialWidth: 130 },
                { label: 'Target Activity', fieldName: 'targetActivity', type: 'number', sortable: true, initialWidth: 130 },
                { label: 'Total Activity', fieldName: 'totalActivity', type: 'number', sortable: true, initialWidth: 130 }
            ];

            this.detailModal.isLoading = true;

            // Call Apex method to fetch employee and subordinate performance details
            const response = await getEmployeePerformanceDetails({
                userId: rowDetail.userId,
                startDate: this.filters.date
            });

            if (response.status == 200 && response.data && response.data.length > 0) {
                this.detailModal.data = response.data;
            } else {
                this.detailModal.errorMessage = response.message || 'No subordinates found for this employee';
                this.detailModal.data = [];
            }

            console.log('Employee Hierarchy Details Response:', response);
        } catch (err) {
            console.log(err, err.toString());
            this.detailModal.errorMessage = 'Error loading employee details: ' + err.toString();
            this.detailModal.data = [];
        }
        this.detailModal.isLoading = false;
    }

    async handleClick_totalDistanceCovered(event) {
        try {
            const rowIndex = event.target.dataset.index;
            const rowDetail = this.dashboardDataForDisplay[rowIndex];

            console.log(rowDetail);
            this.detailModal.title = 'Total Distance Covered (' + rowDetail.name + ')';
            this.detailModal.errorMessage = null;
            this.detailModal.data = [];
            this.detailModal.isVisible = true;

            this.detailModal.columns = [
                { label: 'Employee Name', wrapText: true, fieldName: 'employeeName', type: 'text', sortable: true, initialWidth: 250 },
                {
                    label: 'Start Date & Time',
                    fieldName: 'startDateTime',
                    type: 'date',
                    sortable: true,
                    typeAttributes: {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    },
                    initialWidth: 200,
                    wrapText: true
                },
                { label: 'Start Location', wrapText: true, fieldName: 'startLocation', type: 'text', sortable: false, initialWidth: 250 },
                {
                    label: 'End Date & Time',
                    fieldName: 'endDateTime',
                    type: 'date',
                    sortable: true,
                    typeAttributes: {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    },
                    initialWidth: 200,
                    wrapText: true
                },
                { label: 'End Location', wrapText: true, fieldName: 'endLocation', type: 'text', sortable: false, initialWidth: 250 },
                { label: 'Total Distance (km)', wrapText: true, fieldName: 'totalDistance', type: 'text', sortable: true, initialWidth: 250 },
                { label: 'Travel Mode', wrapText: true, fieldName: 'travelMode', type: 'text', sortable: true, initialWidth: 250 },
                { label: 'End Address', wrapText: true, fieldName: 'EndAddress', type: 'text', sortable: true, initialWidth: 250 },
                { label: 'Start Address', wrapText: true, fieldName: 'StartAddress', type: 'text', sortable: true, initialWidth: 250 }
            ];

            this.detailModal.isLoading = true;
            const response = await getLocalConveyanceData({
                userId: rowDetail.userId,
                dateFilter: this.filters.date
            });

            if (response.status == 200) {
                this.detailModal.errorMessage = null;
                console.log('LocalConveyance Data Response: ', response.data);
                this.detailModal.data = response.data;
            } else if (response.status == 404) {
                this.detailModal.errorMessage = response.message || 'No distance records to display';
            } else if (response.message) {
                this.detailModal.errorMessage = response.message;
            }

            console.log('LocalConveyance Response: ', JSON.stringify(response));
        } catch (err) {
            console.log(err, err.toString());
            this.detailModal.errorMessage = 'Error loading distance data: ' + err.toString();
            this.detailModal.data = [];
        }
        this.detailModal.isLoading = false;
    }

    async handleClick_MonthlyDistanceCovered(event) {
        try {
            event.preventDefault();
            const rowIndex = event.target.dataset.index;
            const rowDetail = this.dashboardDataForDisplay[rowIndex];

            this.detailModal.title = 'Monthly Distance Covered (' + rowDetail.name + ')';
            this.detailModal.errorMessage = null;
            this.detailModal.data = [];
            this.detailModal.isVisible = true;

            this.detailModal.columns = [
                { label: 'Employee Name', wrapText: true, fieldName: 'employeeName', type: 'text', sortable: true, initialWidth: 250 },
                {
                    label: 'Start Date & Time',
                    fieldName: 'startDateTime',
                    type: 'date',
                    sortable: true,
                    typeAttributes: {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    },
                    initialWidth: 200,
                    wrapText: true
                },
                { label: 'Start Location', wrapText: true, fieldName: 'startLocation', type: 'text', sortable: false, initialWidth: 250 },
                {
                    label: 'End Date & Time',
                    fieldName: 'endDateTime',
                    type: 'date',
                    sortable: true,
                    typeAttributes: {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    },
                    initialWidth: 200,
                    wrapText: true
                },
                { label: 'End Location', wrapText: true, fieldName: 'endLocation', type: 'text', sortable: false, initialWidth: 250 },
                { label: 'Total Distance (km)', wrapText: true, fieldName: 'totalDistance', type: 'text', sortable: true, initialWidth: 250 },
                { label: 'Travel Mode', wrapText: true, fieldName: 'travelMode', type: 'text', sortable: true, initialWidth: 250 },
                { label: 'End Address', wrapText: true, fieldName: 'EndAddress', type: 'text', sortable: true, initialWidth: 250 },
                { label: 'Start Address', wrapText: true, fieldName: 'StartAddress', type: 'text', sortable: true, initialWidth: 250 }
            ];

            this.detailModal.isLoading = true;

            // Get current date for month calculation
            const dateStr = this.filters.date || new Date().toISOString().slice(0, 10);
            const currentDate = new Date(dateStr + 'T00:00:00');
            const monthStartDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
            const monthEndDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

            const startDateStr = monthStartDate.toISOString().split('T')[0];
            const endDateStr = monthEndDate.toISOString().split('T')[0];

            const response = await getLocalConveyanceData({
                userId: rowDetail.userId,
                dateFilter: this.filters.date,
                startDate: startDateStr,
                endDate: endDateStr
            });

            if (response.status == 200) {
                this.detailModal.errorMessage = null;
                console.log('Monthly Distance Data Response: ', response.data);
                this.detailModal.data = response.data;
            } else if (response.status == 404) {
                this.detailModal.errorMessage = response.message || 'No distance records to display';
            } else if (response.message) {
                this.detailModal.errorMessage = response.message;
            }
        } catch (err) {
            console.log(err, err.toString());
            this.detailModal.errorMessage = 'Error loading distance data: ' + err.toString();
            this.detailModal.data = [];
        }
        this.detailModal.isLoading = false;
    }

    // Shared column config for distance detail modals
    get _distanceModalColumns() {
        return [
            { label: 'Employee Name', wrapText: true, fieldName: 'employeeName', type: 'text', sortable: true, initialWidth: 250 },
            {
                label: 'Start Date & Time', fieldName: 'startDateTime', type: 'date', sortable: true,
                typeAttributes: { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true },
                initialWidth: 200, wrapText: true
            },
            { label: 'Start Location', wrapText: true, fieldName: 'startLocation', type: 'text', sortable: false, initialWidth: 250 },
            {
                label: 'End Date & Time', fieldName: 'endDateTime', type: 'date', sortable: true,
                typeAttributes: { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true },
                initialWidth: 200, wrapText: true
            },
            { label: 'End Location', wrapText: true, fieldName: 'endLocation', type: 'text', sortable: false, initialWidth: 250 },
            { label: 'Total Distance (km)', wrapText: true, fieldName: 'totalDistance', type: 'text', sortable: true, initialWidth: 250 },
            { label: 'Travel Mode', wrapText: true, fieldName: 'travelMode', type: 'text', sortable: true, initialWidth: 250 }
        ];
    }

    // Distance click from monthly wrapMnt — data-key is calendar month index (0=Jan … 11=Dec)
    async handleClick_WrapMntDist(event) {
        try {
            event.preventDefault();
            const rowIndex = event.target.dataset.index;
            const calKey = parseInt(event.target.dataset.key);
            const rowDetail = this.dashboardDataForDisplay[rowIndex];

            const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];
            const monthNum = calKey + 1; // 1-based
            const monthName = MONTH_NAMES[calKey];

            this.detailModal.title = monthName + ' Distance (' + rowDetail.name + ')';
            this.detailModal.errorMessage = null;
            this.detailModal.data = [];
            this.detailModal.isVisible = true;
            this.detailModal.columns = this._distanceModalColumns;
            this.detailModal.isLoading = true;

            // FY: April starts fiscal year; Jan-Mar belong to next FY year
            const today = new Date();
            const fyStartYear = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;
            const yearForMonth = monthNum >= 4 ? fyStartYear : fyStartYear + 1;

            const monthStart = new Date(yearForMonth, monthNum - 1, 1);
            const monthEnd = new Date(yearForMonth, monthNum, 0);

            const response = await getLocalConveyanceData({
                userId: rowDetail.userId,
                dateFilter: this.filters.date,
                startDate: monthStart.toISOString().split('T')[0],
                endDate: monthEnd.toISOString().split('T')[0]
            });

            if (response.status == 200) {
                this.detailModal.errorMessage = null;
                this.detailModal.data = response.data;
            } else if (response.status == 404) {
                this.detailModal.errorMessage = response.message || 'No distance records to display';
            } else if (response.message) {
                this.detailModal.errorMessage = response.message;
            }
        } catch (err) {
            console.log(err, err.toString());
            this.detailModal.errorMessage = 'Error loading distance data: ' + err.toString();
            this.detailModal.data = [];
        }
        this.detailModal.isLoading = false;
    }

    // Distance click from quarterly wrapQtr — data-key: 0=Q1(Apr-Jun), 1=Q2(Jul-Sep), 2=Q3(Oct-Dec), 3=Q4(Jan-Mar)
    async handleClick_WrapQtrDist(event) {
        try {
            event.preventDefault();
            const rowIndex = event.target.dataset.index;
            const qtrKey = parseInt(event.target.dataset.key);
            const rowDetail = this.dashboardDataForDisplay[rowIndex];

            const quarterNames = ['Q1 (Apr-Jun)', 'Q2 (Jul-Sep)', 'Q3 (Oct-Dec)', 'Q4 (Jan-Mar)'];
            this.detailModal.title = quarterNames[qtrKey] + ' Distance (' + rowDetail.name + ')';
            this.detailModal.errorMessage = null;
            this.detailModal.data = [];
            this.detailModal.isVisible = true;
            this.detailModal.columns = this._distanceModalColumns;
            this.detailModal.isLoading = true;

            const today = new Date();
            const fyStartYear = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;
            const quarterRanges = [
                { start: new Date(fyStartYear, 3, 1), end: new Date(fyStartYear, 5, 30) }, // Q1 Apr-Jun
                { start: new Date(fyStartYear, 6, 1), end: new Date(fyStartYear, 8, 30) }, // Q2 Jul-Sep
                { start: new Date(fyStartYear, 9, 1), end: new Date(fyStartYear, 11, 31) }, // Q3 Oct-Dec
                { start: new Date(fyStartYear + 1, 0, 1), end: new Date(fyStartYear + 1, 2, 31) } // Q4 Jan-Mar
            ];

            const { start, end } = quarterRanges[qtrKey];

            const response = await getLocalConveyanceData({
                userId: rowDetail.userId,
                dateFilter: this.filters.date,
                startDate: start.toISOString().split('T')[0],
                endDate: end.toISOString().split('T')[0]
            });

            if (response.status == 200) {
                this.detailModal.errorMessage = null;
                this.detailModal.data = response.data;
            } else if (response.status == 404) {
                this.detailModal.errorMessage = response.message || 'No distance records to display';
            } else if (response.message) {
                this.detailModal.errorMessage = response.message;
            }
        } catch (err) {
            console.log(err, err.toString());
            this.detailModal.errorMessage = 'Error loading distance data: ' + err.toString();
            this.detailModal.data = [];
        }
        this.detailModal.isLoading = false;
    }

    downloadDetailModalAsExcel() {
        try {
            if (!this.detailModal.data || this.detailModal.data.length === 0) {
                alert('No data to download');
                return;
            }

            const headers = this.detailModal.columns.map(col => col.label);
            const fieldNames = this.detailModal.columns.map(col => col.fieldName);

            // Helper to format date fields the same way as the datatable typeAttributes
            const formatDateLikeDataTable = (value) => {
                if (!value) return '';
                const date = new Date(value);
                if (isNaN(date)) return value;
                return date.toLocaleString('en-US', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                });
            };

            // Build a set of fieldNames that are date type columns
            const dateFieldNames = new Set(
                this.detailModal.columns
                    .filter(col => col.type === 'date')
                    .map(col => col.fieldName)
            );

            let csvContent = headers.map(h => `"${h}"`).join(',') + '\n';

            this.detailModal.data.forEach(row => {
                const rowValues = fieldNames.map(field => {
                    let value = row[field];

                    if (value === null || value === undefined) {
                        return '';
                    }

                    // Format date fields same as datatable
                    if (dateFieldNames.has(field)) {
                        return `"${formatDateLikeDataTable(value)}"`;
                    }

                    if (value instanceof Date) {
                        value = value.toLocaleString();
                    }

                    return `"${String(value).replace(/"/g, '""')}"`;
                });
                csvContent += rowValues.join(',') + '\n';
            });

            const blob = new Blob([csvContent], { type: 'application/octet-stream' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);

            const fileName = (this.detailModal.title || 'Modal Data')
                .replace(/[^a-zA-Z0-9\s]/g, '')
                .replace(/\s+/g, '_')
                .toLowerCase() + '.csv';

            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            console.log('Excel file downloaded: ' + fileName);
        } catch (err) {
            console.error('Error downloading file: ', err);
            alert('Error downloading file: ' + err.message);
        }
    }
}