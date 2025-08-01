import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function generatePDF() {
    try {
        console.log('Launching browser...');
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        
        const page = await browser.newPage();
        
        // Set viewport for better PDF rendering
        await page.setViewport({
            width: 1200,
            height: 800,
            deviceScaleFactor: 2
        });
        
        const htmlPath = path.join(__dirname, 'meal-plan-calendar.html');
        const fileUrl = `file://${htmlPath}`;
        
        console.log('Loading HTML file...');
        await page.goto(fileUrl, { 
            waitUntil: 'networkidle0',
            timeout: 30000 
        });
        
        // Wait for any animations to complete
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        console.log('Generating PDF...');
        const pdfPath = path.join(__dirname, 'meal-plan-calendar.pdf');
        
        await page.pdf({
            path: pdfPath,
            format: 'A3',
            printBackground: true,
            margin: {
                top: '0.5in',
                right: '0.5in',
                bottom: '0.5in',
                left: '0.5in'
            },
            preferCSSPageSize: true
        });
        
        await browser.close();
        console.log(`PDF generated successfully: ${pdfPath}`);
        
        // Check if file was created
        if (fs.existsSync(pdfPath)) {
            const stats = fs.statSync(pdfPath);
            console.log(`PDF file size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
        }
        
    } catch (error) {
        console.error('Error generating PDF:', error);
        process.exit(1);
    }
}

// Run the PDF generation
generatePDF();