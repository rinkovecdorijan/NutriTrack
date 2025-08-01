import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createFinalPDF() {
    let browser;
    try {
        console.log('🚀 Starting PDF generation...');
        
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            timeout: 60000
        });
        
        const page = await browser.newPage();
        await page.setViewport({ width: 1400, height: 900 });
        
        const htmlPath = path.resolve(__dirname, 'meal-plan-print-optimized.html');
        console.log(`📄 Loading optimized HTML: ${path.basename(htmlPath)}`);
        
        const htmlContent = fs.readFileSync(htmlPath, 'utf8');
        await page.setContent(htmlContent, { 
            waitUntil: ['load', 'domcontentloaded'],
            timeout: 30000 
        });
        
        // Wait for rendering
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        console.log('🖨️ Generating PDF...');
        const pdfPath = path.join(__dirname, 'meal-plan-4weeks-FINAL.pdf');
        
        const pdfOptions = {
            path: pdfPath,
            format: 'A3',
            landscape: true,
            printBackground: true,
            margin: { 
                top: '8mm', 
                right: '8mm', 
                bottom: '8mm', 
                left: '8mm' 
            },
            preferCSSPageSize: true
        };
        
        await page.pdf(pdfOptions);
        
        await browser.close();
        browser = null;
        
        if (fs.existsSync(pdfPath)) {
            const stats = fs.statSync(pdfPath);
            const sizeInMB = (stats.size / 1024 / 1024).toFixed(2);
            console.log(`✅ SUCCESS! PDF created successfully!`);
            console.log(`📂 File: ${path.basename(pdfPath)}`);
            console.log(`📊 Size: ${sizeInMB} MB`);
            console.log(`📍 Location: ${pdfPath}`);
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

createFinalPDF();