import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createSimplePDF() {
    let browser;
    try {
        console.log('Starting PDF generation...');
        
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            timeout: 60000
        });
        
        const page = await browser.newPage();
        await page.setViewport({ width: 1200, height: 800 });
        
        const htmlPath = path.resolve(__dirname, 'meal-plan-calendar.html');
        console.log(`Loading file: ${htmlPath}`);
        
        // Read HTML content and serve it directly
        const htmlContent = fs.readFileSync(htmlPath, 'utf8');
        await page.setContent(htmlContent, { 
            waitUntil: 'networkidle0',
            timeout: 30000 
        });
        
        console.log('Creating PDF...');
        const pdfPath = path.join(__dirname, 'meal-plan-final.pdf');
        
        const pdfOptions = {
            path: pdfPath,
            format: 'A3',
            landscape: true,
            printBackground: true,
            margin: { 
                top: '10mm', 
                right: '10mm', 
                bottom: '10mm', 
                left: '10mm' 
            }
        };
        
        await page.pdf(pdfOptions);
        
        await browser.close();
        browser = null;
        
        if (fs.existsSync(pdfPath)) {
            const stats = fs.statSync(pdfPath);
            const sizeInMB = (stats.size / 1024 / 1024).toFixed(2);
            console.log(`✅ PDF created successfully!`);
            console.log(`📄 File: ${pdfPath}`);
            console.log(`📊 Size: ${sizeInMB} MB`);
        } else {
            throw new Error('PDF file was not created');
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        if (browser) {
            await browser.close();
        }
        process.exit(1);
    }
}

createSimplePDF();