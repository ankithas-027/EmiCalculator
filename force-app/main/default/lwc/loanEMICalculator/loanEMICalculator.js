import { LightningElement, track } from 'lwc';
import fetchCalculatorValues from "@salesforce/apex/LoanEMIFetchMetadata.fetchCalculatorValues";
import fetchCalculatorLabels from "@salesforce/apex/LoanEMIFetchMetadata.fetchCalculatorLabels";

//SVG Import
import EMI_SVGS from "@salesforce/resourceUrl/EmiCalculatorSVGS";


export default class LoanEMICalculator extends LightningElement {
    vehicleLoanURL = `${EMI_SVGS}/EMICalculator/FCLVehicleLoanSVG.svg#FCLVehicleLoanSVG`;
    homeLoanURL = `${EMI_SVGS}/EMICalculator/FCLHomeLoanSVG.svg#FCLHomeLoanSVG`;
    personalLoanURL = `${EMI_SVGS}/EMICalculator/FCLPersonalLoanSVG.svg#FCLPersonalLoanSVG`;
    newVehicleURL = `${EMI_SVGS}/EMICalculator/FCLNewVehicleSVG.svg#FCLNewVehicleSVG`;
    newHybridURL = `${EMI_SVGS}/EMICalculator/FCLNewHybridSVG.svg#FCLNewHybridSVG`;
    preOwnedURL = `${EMI_SVGS}/EMICalculator/FCLPreOwnedSVG.svg#FCLPreOwnedSVG`;
    usedVehicleURL = `${EMI_SVGS}/EMICalculator/FCLUsedVehicleSVG.svg#FCLUsedVehicleSVG`;
    
    // Tracking user inputs and UI updates
    @track loanPrice = 0;
    @track downPayment = 0;
    @track loanTenureValues = [];
    @track orignaleloanTenureValues = []
    @track currencyValues = []
    @track calculationData = {};

    interestRate = 0;
    loanTenure = '';
    principalAmount = 0;
    downPaymentRate =0;
    totalInterest = 0;
    totalAmount = 0;
    monthlyEMI = 0;
    loanType = '';
    maxLoanAmount = 0; 
    errorMsg = ''
    downPaymentErrorMsg = ''
    currency = ''
    stepInterestRate = 0.1
    minInterestRate = 1
    maxInterestRate = 20

    UIprincipalAmount = ''
    UImonthlyEMI = ''
    UItotalAmount = ''
    UItotalInterest = ''

    checkPriceFlag = false;
    checkPriceDownPaymentFlag = false;
    emiCalculated = false;

    //CSS Fields
    calBackground = '#000000'
    fontColor = '#000000'
    fontFamily = '\'Gotham Bold\', \'Arial\', sans-serif';
    buttonsBackgroundcolor = '#000000'
    buttonsTextColor = '#000000'
    backgroundbeforeActive = '#000000';
    backgroundafterActive = '#000000';
    fontInputColor       = '#000000';

    // Storing vehicle type details
    @track loanTypeValue = {
        AutoLoan : {
            value : '',
            interest : '',
            maxtenure : '',
            downpayment : ''
        },
        HomeLoan: {
            value : '',
            interest : '',
            maxtenure : '',
            downpayment : ''
        },
        PersonalLoan: {
            value : '',
            interest : '',
            maxtenure : '',
            downpayment : ''
        }
    }

        // Storing vehicle type details
        @track vehicleTypeValue = {
            Newvehicle : {
                value : '',
                interest : '',
                maxtenure : '',
                downpayment : ''
            },
            NewHybridElectric: {
                value : '',
                interest : '',
                maxtenure : '',
                downpayment : ''
            },
            CertifiedPreOwned: {
                value : '',
                interest : '',
                maxtenure : '',
                downpayment : ''
            },
            UsedVehicle : {
                value : '',
                interest : '',
                maxtenure : '',
                downpayment : ''
            }
        }

    // Label reference for UI text
    @track label = {}

    // fetch initial values and perform calculations
    connectedCallback(){
        this.handleFetchCalculatorLabels();
        this.handleFetchCalculatorValues();
    }

    /**
     * @description Handles selection of vehicle type and updates corresponding values
     */
    idDownPayment = false;
    isVehicle = false;
    isHome = false;
    isPersonal = true;
    handleLoanType(event) {
        event.stopPropagation();
        const clickedItem = event.target.closest('.loan-item');
        console.log('loan type',clickedItem.dataset.value)
        if(clickedItem) {
            this.loanType = clickedItem.dataset.value;
            this.interestRate = clickedItem.dataset.interest;
            this.downPaymentRate = clickedItem.dataset.downpayment;
            const maxTenure = parseInt(clickedItem.dataset.maxtenure).toString()
            this.loanTenureValues = this.orignaleloanTenureValues.slice(0, this.orignaleloanTenureValues.indexOf(maxTenure)+1)
            this.loanPrice = 0
            this.downPayment = 0
            this.vehicleType ='';
            this.emiCalculated = false;
            const selectBox = this.template.querySelector('.loan-tenure-select');
            if (selectBox) {
                selectBox.selectedIndex = 0; 
            }
            this.loanTenure = this.loanTenureValues[0]
        }
        if(this.loanType == this.loanTypeValue.AutoLoan.value){
            this.idDownPayment = false;
            this.isVehicle = true;
            this.isHome = false;
            this.isPersonal = false;
        }else if(this.loanType == this.loanTypeValue.HomeLoan.value){
            this.idDownPayment = false;
            this.isVehicle = false;
            this.isHome = true;
            this.isPersonal = false;
        }else if(this.loanType == this.loanTypeValue.PersonalLoan.value){
            this.idDownPayment = true;
            this.isVehicle = false;
            this.isHome = false;
            this.isPersonal = true;
        }
    }

    handleCarLoanType(event) {
        event.stopPropagation();
        const clickedItem = event.target.closest('.vehicle-item');
        if(clickedItem) {
            this.vehicleType = clickedItem.dataset.value;
            this.interestRate = clickedItem.dataset.interest;
            this.downPaymentRate = clickedItem.dataset.downpayment;
            const maxTenure = parseInt(clickedItem.dataset.maxtenure).toString()
            this.loanTenureValues = this.orignaleloanTenureValues.slice(0, this.orignaleloanTenureValues.indexOf(maxTenure)+1)
            this.loanPrice = 0
            this.downPayment = 0
            this.emiCalculated = false;
            const selectBox = this.template.querySelector('.loan-tenure-select');
            if (selectBox) {
                selectBox.selectedIndex = 0; 
            }
        }
    }

    handleInterestRateChange(event) {
        this.interestRate = parseFloat(event.target.value);
        this.updateSliderStyle(event.target);
        // this.handleCalculation();
    }

    updateSliderStyle(slider) {
        const max = slider.max;
        const value = slider.value;
        const percentage = (value / max) * 100;
        slider.style.setProperty('--track-fill', `${percentage}%`);
    }

    /**
     * @description Handles currency selection
     */
    handleCurrency(event) {
        this.currency = event.target.value
    }

    /**
     * @description Handles changes in car price and auto-calculates down payment
     */
    handleLoanPriceChange(event) {
        this.emiCalculated = false;
        const inputElement = event.target;
        const cursorPosition = inputElement.selectionStart;
        let rawValue = event.target.value.replace(/[^0-9.]/g, '');
        rawValue = rawValue.replace(/(\.\d{2})\d+/, '$1');
        const rawCommaCount = (rawValue.match(/,/g) || []).length;
        const formattedValue = this.formatAmount(rawValue);
        const formattedCommaCount = (formattedValue.match(/,/g) || []).length;
        const cursorAdjustment = formattedCommaCount - rawCommaCount;
        this.loanPrice = formattedValue;
        inputElement.selectionStart = inputElement.selectionEnd = cursorPosition + cursorAdjustment;
        const numericLoanPrice = parseFloat(this.loanPrice.toString().replace(/,/g, ''));
        const numericDownPaymentRate = parseFloat(this.downPaymentRate.toString().replace(/,/g, ''))
        this.downPayment = this.formatAmount((numericLoanPrice * numericDownPaymentRate/100).toString())
    }

    /**
     * @description Handles changes in down payment
     */
    handleDownPayment(event) {
        this.emiCalculated = false;
        this.downPayment = this.formatAmount(event.target.value.replace(/[^0-9.]/g, ''));
    }

    /**
     * @description Handles changes in loan tenure
     */
    handleLoanTenureChange(event) {
        this.emiCalculated = false;
        this.loanTenure = event.target.value;
    }

    /**
     * @description moves the cursor to the right of the input field
     */
    handleFocus(event) {
        const inputElement = event.target
            const valueLength = inputElement.value.length
            inputElement.setSelectionRange(valueLength,valueLength)
        
    }

    /**
     * @description Format the amount to have max two decimal digits
     */
    formatAmount(amount) {
        return Number(amount).toLocaleString("en-US", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        })
    }

    /**
     * @description Format the amount to have max and min two decimal digits
     */
    formatAmountDecimal(amount) {
        return Number(amount).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })
    }
    
    /**
     * @description Calculates EMI, total amount, and interest
     */
    handleCalculation() {
        if((this.interestRate && this.loanPrice && this.loanPrice != 0 && this.loanTenure ) && (!this.checkPriceFlag && !this.checkPriceDownPaymentFlag)) {
            const numericLoanPrice = parseFloat(this.loanPrice.toString().replace(/,/g, ''));
            const numericDownPayment = parseFloat(this.downPayment.toString().replace(/,/g, ''));
            const principal = numericLoanPrice - numericDownPayment
            const monthlyInterestRate = (this.interestRate / 12) / 100;
            const totalPayments = this.loanTenure ? this.loanTenure : 0;
            const emi = principal * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, totalPayments) / 
                (Math.pow(1 + monthlyInterestRate, totalPayments) - 1);

            this.totalAmount = emi * totalPayments;
            this.totalInterest = this.totalAmount - principal;
            this.monthlyEMI = emi ? emi.toFixed(2) : 0;
            this.principalAmount = principal ? principal.toFixed(2) : 0;
            this.totalAmount = this.totalAmount ? this.totalAmount.toFixed(2) : 0;
            this.totalInterest = this.totalInterest ? this.totalInterest.toFixed(2) : 0;
            this.UItotalAmount = this.formatAmountDecimal(this.totalAmount.replace(/[^0-9.]/g, ''))
            this.UImonthlyEMI = this.formatAmountDecimal(this.monthlyEMI.replace(/[^0-9.]/g, ''))
            this.UIprincipalAmount = this.formatAmountDecimal(this.principalAmount.replace(/[^0-9.]/g, ''))
            this.UItotalInterest = this.formatAmountDecimal(this.totalInterest.replace(/[^0-9.]/g, ''))
            this.submitCalculation();
        } else {
            this.totalInterest = 0;
            this.principalAmount = 0;
            this.monthlyEMI = 0;
            this.totalAmount = 0;
            this.submitCalculation();
        }
    }

    /**
     * @description Dispatch an event with the calculated data
     */
    submitCalculation() {
        const numericDownPayment = parseFloat(this.downPayment.toString().replace(/,/g, ''));
        this.calculationData = {
            monthlyEMI : this.monthlyEMI,
            principalAmount: this.principalAmount,
            interestRate: this.interestRate,
            loanTenure: this.loanTenure,
            loanType: this.loanType,
            DownPayment : numericDownPayment
        }
        this.dispatchEvent(new CustomEvent('calculation', {
            detail : {
                monthlyEMI : this.monthlyEMI,
                principalAmount: this.principalAmount,
                interestRate: this.interestRate,
                loanTenure: this.loanTenure,
                loanType: this.loanType,
                DownPayment : numericDownPayment
            }
        }))
    }

    handleApplyNow(){
        if(this.loanPrice!=0 && this.loanPrice!=null && (!this.checkPriceFlag && !this.checkPriceDownPaymentFlag)){
            this.handleCalculation();
            this.emiCalculated = true;
        }
    }
 
    handleCancleNow(){
        this.loanType = '';
        this.vehicleType = '';
        this.loanPrice = 0;
        this.downPayment = 0;
        this.idDownPayment = false;
        this.isVehicle = false;
        this.isHome = false;
        this.isPersonal = true; 
        this.interestRate = this.minInterestRate;
        const selectBox = this.template.querySelector('.loan-tenure-select');
        if (selectBox) {
            selectBox.selectedIndex = 0; 
        }
        this.emiCalculated = false;
    }
    handleFetchCalculatorLabels(){
         fetchCalculatorLabels({ recordName: 'Loan_Calculator'})
        .then((result)=> {
            if(result !== null) {
                this.label.AutoLoan = result.AutoLoan
                this.label.Calculate = result.CalculateButtonLabel
                this.label.CalculatorHeading = result.CalculatorHeading
                this.label.Cancel = result.CancelButtonLabel
                this.label.Calculator_ErrorMsg2 = result.DownPayment_DefaultError
                this.label.Calculator_ErrorMsg = result.DownPayment_LoanPriceError
                this.label.DownPayment = result.DownPaymentLabel
                this.label.HomeLoan = result.HomeLoanLabel
                this.label.HomePrice = result.HomePriceLabel
                this.label.InMonths = result.InMonthsOrYears
                this.label.InterestRate = result.InterestRateLabel
                this.label.LoanPriceErrorMessage = result.LoanPriceErrorMessage
                this.label.LoanPrice = result.LoanPriceLabel
                this.label.LoanLength = result.LoanTenureLabel
                this.label.LoanType = result.LoanType
                this.label.MonthlyEMI = result.MonthlyEMILabel
                this.label.NewCombustion = result.NewCombustionLabel
                this.label.NewHybridElectric = result.NewHybridElectricLabel
                this.label.PersonalLoan = result.PersonalLoanLabel
                this.label.PreOwnedCertified = result.PreOwnedCertifiedLabel
                this.label.PrincipalAmount = result.PrincipalAmountLabel
                this.label.TotalAmount = result.TotalAmountLabel
                this.label.TotalInterest = result.TotalInterestLabel
                this.label.UsedVehicle = result.UsedVehicleLabel
                this.label.VehiclePrice = result.VehiclePriceLabel
                this.label.VehicleType = result.VehicleTypeLabel
            }
        })
        .catch((error)=> {
            console.log('error in getting calculator values: ', JSON.stringify(error));
        })
    }

    /**
     * @description Fetch the calculator values from custom meta data
     */
    handleFetchCalculatorValues() {
        fetchCalculatorValues({ recordName: 'Loan_Calculator'})
        .then((result)=> {
            if(result !== null) {
                this.maxLoanAmount = result.MaxLoanAmount
                this.loanTenureValues = result.LoanTenure.split(',');
                this.orignaleloanTenureValues = result.LoanTenure.split(',');
                this.loanTypeValue.AutoLoan.interest = result.AutoLoanInterestRate;
                this.loanTypeValue.HomeLoan.interest = result.HomeLoanInterestRate;
                this.loanTypeValue.PersonalLoan.interest = result.PersonalLoanInterestRate;
                this.loanTypeValue.AutoLoan.maxtenure = result.AutoLoanTenure;
                this.loanTypeValue.HomeLoan.maxtenure = result.HomeLoanTenure;
                this.loanTypeValue.PersonalLoan.maxtenure = result.PersonalLoanTenure
                this.loanTypeValue.AutoLoan.downpayment = result.AutoLoanDownPayment
                this.loanTypeValue.HomeLoan.downpayment = result.HomeLoanDownPayment
                this.loanTypeValue.PersonalLoan.downpayment = result.PersonalLoanDownPayment
                this.vehicleTypeValue.Newvehicle.interest = result.NewVehicleInterest
                this.vehicleTypeValue.NewHybridElectric.interest = result.HybridVehicleInterest
                this.vehicleTypeValue.CertifiedPreOwned.interest = result.PreOwnerVehicleInterest
                this.vehicleTypeValue.UsedVehicle.interest = result.UsedVehicleInterest
                this.vehicleTypeValue.Newvehicle.maxtenure = result.NewVehicleTenure
                this.vehicleTypeValue.NewHybridElectric.maxtenure = result.HybridVehicleTenure
                this.vehicleTypeValue.CertifiedPreOwned.maxtenure = result.PreOwnerVehicleTenure
                this.vehicleTypeValue.UsedVehicle.maxtenure = result.UsedVehicleTenure
                this.vehicleTypeValue.Newvehicle.downpayment = result.NewVehicleDownPayment
                this.vehicleTypeValue.NewHybridElectric.downpayment = result.HybridVehicleDownPayment
                this.vehicleTypeValue.CertifiedPreOwned.downpayment = result.PreOwnerVehicleDownPayment
                this.vehicleTypeValue.UsedVehicle.downpayment = result.UsedVehicleDownPayment
                this.maxInterestRate = result.MaxInterestRate;
                this.minInterestRate = result.MinInterestRate;
                this.currencyValues = result.Currency.split(',');
                this.currency = this.currencyValues[0]
                const temp = result.LoanType.split(',');
                temp.forEach(item => {
                    const [order, name] = item.split(':')
                    if(order === '1') {
                        this.loanTypeValue.AutoLoan.value = name
                    } else if (order === '2') {
                        this.loanTypeValue.HomeLoan.value = name
                    } else if(order === '3') {
                        this.loanTypeValue.PersonalLoan.value = name
                    }
                });
                const vehTemp = result.VehicleType.split(',');
                vehTemp.forEach(item => {
                    const [order, name] = item.split(':')
                    if(order === '1') {
                        this.vehicleTypeValue.Newvehicle.value = name
                    } else if (order === '2') {
                        this.vehicleTypeValue.NewHybridElectric.value = name
                    } else if(order === '3') {
                        this.vehicleTypeValue.CertifiedPreOwned.value = name
                    } else if(order === '4') {
                        this.vehicleTypeValue.UsedVehicle.value = name
                    }
                });
                //CSSProperty
                this.calBackground = result.CalBackgroundCss;
                this.fontColor = result.FontColor;
                this.fontFamily = result.FontFamily;
                this.buttonsBackgroundcolor = result.ButtonBackground;
                this.buttonsTextColor = result.ButtonTextColor;
                this.fontInputColor = result.FontInputColor;
                this.backgroundbeforeActive = result.InputBackGroundColor;
                this.backgroundafterActive = result.BackgroundColorAfterActive;
                this.applyCSSStlye();
            }
        })
        .catch((error)=> {
            console.log('error in getting calculator values: ', JSON.stringify(error));
        })
    }
    applyCSSStlye(){
         this.template.host.style.setProperty('--calBg', this.calBackground);
         this.template.host.style.setProperty('--fontColor', this.fontColor);
         this.template.host.style.setProperty('--fontFamily', this.fontColor);
         this.template.host.style.setProperty('--buttonsBackgroundcolor', this.buttonsBackgroundcolor);
         this.template.host.style.setProperty('--buttonsTextColor', this.buttonsTextColor);
         this.template.host.style.setProperty('--fontInputColor', this.fontInputColor);
         this.template.host.style.setProperty('--backgroundafterActive', this.backgroundafterActive);
         this.template.host.style.setProperty('--backgroundbeforeActive', this.backgroundbeforeActive);
    }

    /**
     * @description make the vehicle boxes as active
     */
    get styleForAutoLoan() {
        return this.loanType == 'Auto Loan' ? 'icon active' : 'icon'    
    }
 
    get styleForHomeLoan() {
        return this.loanType == 'Home Loan' ? 'icon active' : 'icon'    
    }
 
    get styleForPersonalLoan() {
        return this.loanType == 'Personal Loan' ? 'icon active' : 'icon'    
    }
     get styleForNewCombustion() {
        return this.vehicleType == 'New vehicle' ? 'icon active' : 'icon'    
    }
    get styleForHybridElectric() {
        return this.vehicleType == 'New Hybrid/Electric vehicles' ? 'icon active' : 'icon'    
    }
    get styleForPreOwned() {
        return this.vehicleType == 'Certified pre owned' ? 'icon active' : 'icon'    
    }
    get styleForUsed() {
        return this.vehicleType == 'Used Vehicle' ? 'icon active' : 'icon'    
    }

    /**
     * @description Check Car Price is valid or not
     */
    get checkPrice() {
        const numericLoanPrice = parseFloat(this.loanPrice.toString().replace(/,/g, ''));
        if (this.label?.LoanPriceErrorMessage && this.maxLoanAmount) {
            this.errorMsg = this.label.LoanPriceErrorMessage.replace('${maxLoanAmount}', this.maxLoanAmount);
        }
        // this.errorMsg = this.label.LoanPriceErrorMessage.replace('${maxLoanAmount}', this.maxLoanAmount);
        this.checkPriceFlag = Number(this.maxLoanAmount) < numericLoanPrice ? true : false
        return Number(this.maxLoanAmount) < numericLoanPrice;
    }

    /**
     * @description Check Down Payment is valid or not
     */
    get checkDownPayment() {
        const numericLoanPrice = parseFloat(this.loanPrice.toString().replace(/,/g, ''))
        const numericDownPaymentRate = parseFloat(this.downPaymentRate.toString().replace(/,/g, ''))
        const numericDownPayment = parseFloat(this.downPayment.toString().replace(/,/g, ''));

        if(numericLoanPrice !== 0 || numericDownPayment !== 0) {
            if(numericDownPayment >= numericLoanPrice && this.label?.Calculator_ErrorMsg) {
                this.checkPriceDownPaymentFlag = true  
                this.downPaymentErrorMsg = this.label.Calculator_ErrorMsg
                return true
            } else if((numericLoanPrice * numericDownPaymentRate/100) > numericDownPayment && this.label?.Calculator_ErrorMsg2) {
                this.downPaymentErrorMsg = `${this.label.Calculator_ErrorMsg2} ${numericLoanPrice * numericDownPaymentRate/100}.`
                this.checkPriceDownPaymentFlag = true
                return true
            } else {
                this.checkPriceDownPaymentFlag = false
                return false
            }
        } 
         else {
            this.checkPriceDownPaymentFlag = false
            return false
        }
    }

}