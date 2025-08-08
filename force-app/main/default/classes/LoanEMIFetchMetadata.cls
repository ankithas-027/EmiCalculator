/**
 * @name LoanEMIFetchMetadata
 * @description
 * This Apex class retrieves configuration values from custom metadata type
 * `Loan_Calculator_Values__mdt` based on the developer name. These values
 * include loan rates, tenures, down payments, and UI styling options.
 * Intended for use in Lightning components like LWC or Aura.

 * @author Sachin
 * @created 2025-07-29
 */
public with sharing class LoanEMIFetchMetadata {

    /**
     * @name fetchCalculatorValues
     * @description
     * Public static method exposed to Aura/LWC that fetches loan calculator configuration
     * by developer name. Results are cacheable and returned as key-value pairs.
     *
     * @param recordName The DeveloperName of the Loan_Calculator_Values__mdt record.
     * @return A Map<String, String> containing loan config and UI styling settings.
     *         Returns null if the record is not found.
     *
     * @example
     * Map<String, String> data = LoanEMIFetchMetadata.fetchCalculatorValues('Default_Loan_Config');
     * String rate = data.get('AutoLoanInterestRate');
     */
    @AuraEnabled(cacheable=true)
    public static Map<String, String> fetchCalculatorValues(String recordName) {
        // Query the custom metadata based on developer name
        List<Loan_Calculator_Values__mdt> loanData = [
            SELECT LoanTenure__c, Auto_Loan_Interest_Rate__c, Home_Loan_Interest_Rate__c,
                   Personal_Loan_Interest_Rate__c, Max_Principal__c, LoanType__c,
                   Auto_Loan_Max_Loan_Tenure__c, Personal_Loan_Max_Loan_Tenure__c,
                   Home_Loan_Max_Loan_Tenure__c, Currency__c, Home_Loan_Down_Payment_Rate__c,
                   Auto_Loan_Down_Payment_Rate__c, Personal_Loan_Down_Payment_Rate__c,
                   New_Vehicle_Interest_Rate__c, Hybrid_Vehicle_Interest_Rate__c,
                   Pre_Owner_Vehicle_Interest_Rate__c, Used_Vehicle_Interest_Rate__c,
                   VehicleType__c, New_Vehicle_Max_Loan_Tenure__c, Pre_Owner_Max_Loan_Tenure__c,
                   Used_Vehicle_Max_Loan_Tenure__c, Hybrid_Vehicle_Max_Loan_Tenure__c,
                   Hybrid_Vehicle_Down_Payment_Rate__c, New_Vehicle_Down_Payment_Rate__c,
                   Pre_Owner_Down_Payment_Rate__c, Used_Vehicle_Down_Payment_Rate__c,
                   CalculatorBgcolor__c, ButtonColor__c, ButtonTextColor__c,
                   FontColor__c, FontFamily__c, FontInputColor__c,Max_Interest_Rate__c,Min_Interest_Rate__c,
                   BackgroundColorAfterActive__c,InputBackGroundColor__c
            FROM Loan_Calculator_Values__mdt
            WHERE DeveloperName = :recordName
            WITH SECURITY_ENFORCED
            LIMIT 1
        ];

        // Return null if no record is found
        if (loanData.isEmpty()) {
            return null;
        }

        return buildMetadataMap(loanData[0]);
    }

    /**
     * @name fetchCalculatorValues
     * @description
     * Public static method exposed to Aura/LWC that fetches loan calculator configuration
     * by developer name. Results are cacheable and returned as key-value pairs.
     *
     * @param recordName The DeveloperName of the Loan_Calculator_Values__mdt record.
     * @return A Map<String, String> containing loan config and UI styling settings.
     *         Returns null if the record is not found.
     *
     * @example
     * Map<String, String> data = LoanEMIFetchMetadata.fetchCalculatorValues('Default_Loan_Config');
     * String rate = data.get('AutoLoanInterestRate');
     */
    @AuraEnabled(cacheable=true)
    public static Map<String, String> fetchCalculatorLabels(String recordName) {
        // Query the custom metadata based on developer name
        List<Loan_Calculator_Labels__mdt> loanLabelData = [
            SELECT AutoLoan__c, CalculateButtonLabel__c, CalculatorHeading__c,
                   CancelButtonLabel__c, DownPayment_DefaultError__c, DownPayment_LoanPriceError__c,
                   DownPaymentLabel__c, HomeLoanLabel__c,
                   HomePriceLabel__c, InMonthsOrYears__c, InterestRateLabel__c,
                   LoanPriceErrorMessage__c, LoanPriceLabel__c,
                   LoanTenureLabel__c, LoanType__c,
                   MonthlyEMILabel__c, NewCombustionLabel__c,
                   NewHybridElectricLabel__c, PersonalLoanLabel__c, PreOwnedCertifiedLabel__c,
                   PrincipalAmountLabel__c, TotalAmountLabel__c,
                   TotalInterestLabel__c, UsedVehicleLabel__c,
                   VehiclePriceLabel__c, VehicleTypeLabel__c
            FROM Loan_Calculator_Labels__mdt
            WHERE DeveloperName = :recordName
            WITH SECURITY_ENFORCED
            LIMIT 1
        ];
        if (loanLabelData.isEmpty()) {
            return null;
        }

        return buildLabelMetadataMap(loanLabelData[0]);
    }

    /**
     * @name buildMetadataMap
     * @description
     * Helper method that converts the custom metadata record to a map of key-value string pairs.
     *
     * @param data The Loan_Calculator_Values__mdt record.
     * @return A Map<String, String> containing formatted configuration values.
     */
    private static Map<String, String> buildMetadataMap(Loan_Calculator_Values__mdt data) {
        Map<String, String> result = new Map<String, String>();

        // Loan types and general loan info
        result.put('LoanTenure', data.LoanTenure__c);
        result.put('AutoLoanInterestRate', String.valueOf(data.Auto_Loan_Interest_Rate__c));
        result.put('HomeLoanInterestRate', String.valueOf(data.Home_Loan_Interest_Rate__c));
        result.put('PersonalLoanInterestRate', String.valueOf(data.Personal_Loan_Interest_Rate__c));
        result.put('AutoLoanTenure', String.valueOf(data.Auto_Loan_Max_Loan_Tenure__c));
        result.put('HomeLoanTenure', String.valueOf(data.Home_Loan_Max_Loan_Tenure__c));
        result.put('PersonalLoanTenure', String.valueOf(data.Personal_Loan_Max_Loan_Tenure__c));
        result.put('MaxLoanAmount', String.valueOf(data.Max_Principal__c));
        result.put('MaxInterestRate', String.valueOf(data.Max_Interest_Rate__c));
        result.put('MinInterestRate', String.valueOf(data.Min_Interest_Rate__c));
        result.put('LoanType', data.LoanType__c);
        result.put('Currency', data.Currency__c);

        // Down payments for loan types
        result.put('PersonalLoanDownPayment', String.valueOf(data.Personal_Loan_Down_Payment_Rate__c));
        result.put('AutoLoanDownPayment', String.valueOf(data.Auto_Loan_Down_Payment_Rate__c));
        result.put('HomeLoanDownPayment', String.valueOf(data.Home_Loan_Down_Payment_Rate__c));

        // Vehicle-related interest and tenure
        result.put('VehicleType', data.VehicleType__c);
        result.put('NewVehicleInterest', String.valueOf(data.New_Vehicle_Interest_Rate__c));
        result.put('HybridVehicleInterest', String.valueOf(data.Hybrid_Vehicle_Interest_Rate__c));
        result.put('PreOwnerVehicleInterest', String.valueOf(data.Pre_Owner_Vehicle_Interest_Rate__c));
        result.put('UsedVehicleInterest', String.valueOf(data.Used_Vehicle_Interest_Rate__c));
        result.put('NewVehicleTenure', String.valueOf(data.New_Vehicle_Max_Loan_Tenure__c));
        result.put('HybridVehicleTenure', String.valueOf(data.Hybrid_Vehicle_Max_Loan_Tenure__c));
        result.put('PreOwnerVehicleTenure', String.valueOf(data.Pre_Owner_Max_Loan_Tenure__c));
        result.put('UsedVehicleTenure', String.valueOf(data.Used_Vehicle_Max_Loan_Tenure__c));

        // Vehicle down payments
        result.put('UsedVehicleDownPayment', String.valueOf(data.Used_Vehicle_Down_Payment_Rate__c));
        result.put('PreOwnerVehicleDownPayment', String.valueOf(data.Pre_Owner_Down_Payment_Rate__c));
        result.put('NewVehicleDownPayment', String.valueOf(data.New_Vehicle_Down_Payment_Rate__c));
        result.put('HybridVehicleDownPayment', String.valueOf(data.Hybrid_Vehicle_Down_Payment_Rate__c));

        // UI Styling values
        result.put('CalBackgroundCss', data.CalculatorBgcolor__c);
        result.put('FontColor', data.FontColor__c);
        result.put('FontFamily', data.FontFamily__c);
        result.put('ButtonBackground', data.ButtonColor__c);
        result.put('ButtonTextColor', data.ButtonTextColor__c);
        result.put('FontInputColor', data.FontInputColor__c);

        // Static UI Defaults
        result.put('InputBackGroundColor', data.InputBackGroundColor__c);
        result.put('BackgroundColorAfterActive', data.BackgroundColorAfterActive__c);

        return result;
    }
    /**
     * @name buildMetadataMap
     * @description
     * Helper method that converts the custom metadata record to a map of key-value string pairs.
     *
     * @param data The Loan_Calculator_Labels__mdt record.
     * @return A Map<String, String> containing formatted configuration values.
     */
    private static Map<String, String> buildLabelMetadataMap(Loan_Calculator_Labels__mdt data) {
        Map<String, String> result = new Map<String, String>();

        result.put('AutoLoan', data.AutoLoan__c);
        result.put('CalculateButtonLabel', String.valueOf(data.CalculateButtonLabel__c));
        result.put('CalculatorHeading', String.valueOf(data.CalculatorHeading__c));
        result.put('CancelButtonLabel', String.valueOf(data.CancelButtonLabel__c));
        result.put('DownPayment_DefaultError', String.valueOf(data.DownPayment_DefaultError__c));
        result.put('DownPayment_LoanPriceError', String.valueOf(data.DownPayment_LoanPriceError__c));
        result.put('DownPaymentLabel', String.valueOf(data.DownPaymentLabel__c));
        result.put('HomeLoanLabel', String.valueOf(data.HomeLoanLabel__c));
        result.put('HomePriceLabel', String.valueOf(data.HomePriceLabel__c));
        result.put('InMonthsOrYears', String.valueOf(data.InMonthsOrYears__c));
        result.put('InterestRateLabel', data.InterestRateLabel__c);
        result.put('LoanPriceErrorMessage', data.LoanPriceErrorMessage__c);
        result.put('LoanPriceLabel', String.valueOf(data.LoanPriceLabel__c));
        result.put('LoanTenureLabel', String.valueOf(data.LoanTenureLabel__c));
        result.put('LoanType', String.valueOf(data.LoanType__c));
        result.put('MonthlyEMILabel', data.MonthlyEMILabel__c);
        result.put('NewCombustionLabel', String.valueOf(data.NewCombustionLabel__c));
        result.put('NewHybridElectricLabel', String.valueOf(data.NewHybridElectricLabel__c));
        result.put('PersonalLoanLabel', String.valueOf(data.PersonalLoanLabel__c));
        result.put('PreOwnedCertifiedLabel', String.valueOf(data.PreOwnedCertifiedLabel__c));
        result.put('PrincipalAmountLabel', String.valueOf(data.PrincipalAmountLabel__c));
        result.put('TotalAmountLabel', String.valueOf(data.TotalAmountLabel__c));
        result.put('TotalInterestLabel', String.valueOf(data.TotalInterestLabel__c));
        result.put('UsedVehicleLabel', String.valueOf(data.UsedVehicleLabel__c));
        result.put('VehiclePriceLabel', String.valueOf(data.VehiclePriceLabel__c));
        result.put('VehicleTypeLabel', String.valueOf(data.VehicleTypeLabel__c));
        return result;
    }
}