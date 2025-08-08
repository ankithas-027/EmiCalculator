@IsTest
public class LoanEMIFetchMetadataTest {

    private static User createTestUser() {
        Profile p = [SELECT Id FROM Profile WHERE Name='System Administrator' LIMIT 1];
        User u = new User(
            Alias = 'testuser',
            Email = 'testuser@example.com',
            EmailEncodingKey = 'UTF-8',
            LastName = 'Test',
            LanguageLocaleKey = 'en_US',
            LocaleSidKey = 'en_US',
            ProfileId = p.Id,
            TimeZoneSidKey = 'America/Los_Angeles',
            Username = 'testusers' + DateTime.now().getTime() + '@example.com'
        );
        return u;
    }

    @IsTest
    static void testFetchCalculatorValuesWithValidRecordName() {
        User u = createTestUser();
        insert u;

        System.runAs(u) {
            Test.startTest();
            Map<String, String> result = LoanEMIFetchMetadata.fetchCalculatorValues('Loan_Calculator');
            Test.stopTest();

            System.assertNotEquals(null, result, 'The result should not be null for valid record');
            System.assert(result.containsKey('LoanTenure'), 'Result should contain LoanTenure key');
            System.assert(result.containsKey('AutoLoanInterestRate'), 'Result should contain AutoLoanInterestRate key');
            System.assert(result.containsKey('CalBackgroundCss'), 'Result should contain CalBackgroundCss key');
        }
    }
    @IsTest
    static void testFetchCalculatorLabelsWithValidRecordName() {
        User u = createTestUser();
        insert u;

        System.runAs(u) {
            Test.startTest();
            Map<String, String> result = LoanEMIFetchMetadata.fetchCalculatorLabels('Loan_Calculator');
            Test.stopTest();

            System.assertNotEquals(null, result, 'The result should not be null for valid record');
            System.assert(result.containsKey('AutoLoan'), 'Result should contain AutoLoan key');
            System.assert(result.containsKey('CalculatorHeading'), 'Result should contain CalculatorHeading key');
            System.assert(result.containsKey('CalculateButtonLabel'), 'Result should contain CalculateButtonLabel key');
        }
    }
}