import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function generateCleanPDF() {
    let browser;
    try {
        console.log('Launching browser...');
        browser = await puppeteer.launch({
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
                '--no-first-run',
                '--no-zygote',
                '--single-process'
            ]
        });
        
        const page = await browser.newPage();
        
        // Set viewport for better rendering
        await page.setViewport({
            width: 1400,
            height: 900,
            deviceScaleFactor: 1
        });
        
        const htmlPath = path.join(__dirname, 'meal-plan-calendar.html');
        const fileUrl = `file://${htmlPath.replace(/\\/g, '/')}`;
        
        console.log(`Loading HTML file: ${fileUrl}`);
        await page.goto(fileUrl, { 
            waitUntil: ['load', 'domcontentloaded', 'networkidle0'],
            timeout: 60000 
        });
        
        // Wait for content to load and animations to settle
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Add CSS to optimize for PDF
        await page.addStyleTag({
            content: `
                @media print {
                    * {
                        -webkit-print-color-adjust: exact !important;
                        color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    body {
                        margin: 0 !important;
                        padding: 10px !important;
                        background: white !important;
                    }
                    .print-button {
                        display: none !important;
                    }
                    .week {
                        page-break-inside: avoid;
                        margin-bottom: 30px !important;
                        box-shadow: none !important;
                    }
                    .days-grid {
                        page-break-inside: avoid;
                    }
                    .day {
                        min-height: 280px !important;
                        page-break-inside: avoid;
                    }
                    h1 {
                        color: #333 !important;
                        text-shadow: none !important;
                    }
                    .week-header {
                        color: white !important;
                        text-shadow: none !important;
                    }
                }
            `
        });
        
        console.log('Generating PDF...');
        const pdfPath = path.join(__dirname, 'meal-plan-calendar-clean.pdf');
        
        await page.pdf({
            path: pdfPath,
            format: 'A3',
            landscape: true,
            printBackground: true,
            margin: {
                top: '15mm',
                right: '15mm',
                bottom: '15mm',
                left: '15mm'
            },
            preferCSSPageSize: false,
            displayHeaderFooter: false
        });
        
        console.log(`PDF generated successfully: ${pdfPath}`);
        
        // Check if file was created and get size
        if (fs.existsSync(pdfPath)) {
            const stats = fs.statSync(pdfPath);
            console.log(`PDF file size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
            return pdfPath;
        } else {
            throw new Error('PDF file was not created');
        }
        
    } catch (error) {
        console.error('Error generating PDF:', error);
        throw error;
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

// Run the PDF generation
generateCleanPDF()
    .then(pdfPath => {
        console.log('✅ PDF generation completed successfully!');
        console.log(`📄 File location: ${pdfPath}`);
    })
    .catch(error => {
        console.error('❌ PDF generation failed:', error.message);
        process.exit(1);
    });