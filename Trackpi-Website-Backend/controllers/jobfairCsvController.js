const axios = require('axios');
const { Readable } = require('stream');

exports.getjobfairCsvFile = async (req, res) => {
   
    const { type } = req.query;

// Validate type query parameter
if (!type || !['company', 'user', 'selection'].includes(type)) {
    return res.status(400).json({ message: 'Invalid type. Use ?type=company, ?type=user, ?type=selection' });
}


    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Define API URLs based on the type
        const apiUrlMap = {
            company:  'http://localhost:3001/api/jobfair/companies/getAllCompanies',
            user: 'http://localhost:3001/api/jobfair/getAllUsers',
            selection: 'http://localhost:3001/api/selections/getAllSelections',
        };

        const apiUrl = apiUrlMap[type];

        // Fetch data from the selected API
        const response = await axios.get(apiUrl, {
            headers: { Authorization: `Bearer ${token}` },
        });

        const data = response.data;

        if (!data || data.length === 0) {
            return res.status(404).json({ error: `No ${type} data available for export.` });
        }

        // Extract column headers from the first object in the data array
        const headers = Object.keys(data[0]).join(',');

        // Format rows with proper CSV formatting, including escaping quotes within values
        const rows = data.map(item =>
            Object.values(item)
                .map(value => `"${String(value).replace(/"/g, '""')}"`)
                .join(',')
        );

        // Join headers and rows to create CSV content
        const csv = [headers, ...rows].join('\n');

        // If the dataset is large, stream the CSV to avoid memory overload
        const readable = Readable.from(csv.split('\n'));
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=${type || 'data'}.csv`);
        
        readable.pipe(res);

    } catch (error) {
        console.error('Error exporting CSV:', error.message);
        res.status(500).json({ error: 'An error occurred while exporting data.' });
    }
};
