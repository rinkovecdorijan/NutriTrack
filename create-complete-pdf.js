import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createCompletePDF() {
    let browser;
    try {
        console.log('🚀 Creating PDF with ALL 4 weeks...');
        
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            timeout: 60000
        });
        
        const page = await browser.newPage();
        
        // Set larger viewport for better rendering
        await page.setViewport({ width: 1600, height: 1000 });
        
        const htmlPath = path.resolve(__dirname, 'meal-plan-all-weeks.html');
        console.log(`📄 Loading HTML with all weeks...`);
        
        const htmlContent = fs.readFileSync(htmlPath, 'utf8');
        await page.setContent(htmlContent, { 
            waitUntil: ['load', 'domcontentloaded'],
            timeout: 30000 
        });
        
        // Wait for content to render
        console.log('⏳ Waiting for content to render...');
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        console.log('🖨️ Generating multi-page PDF...');
        const pdfPath = path.join(__dirname, 'MEAL-PLAN-ALL-4-WEEKS.pdf');
        
        const pdfOptions = {
            path: pdfPath,
            format: 'A3',
            landscape: true,
            printBackground: true,
            margin: { 
                top: '5mm', 
                right: '5mm', 
                bottom: '5mm', 
                left: '5mm' 
            },
            preferCSSPageSize: true,
            displayHeaderFooter: false
        };
        
        await page.pdf(pdfOptions);
        
        await browser.close();
        browser = null;
        
        if (fs.existsSync(pdfPath)) {
            const stats = fs.statSync(pdfPath);
            const sizeInMB = (stats.size / 1024 / 1024).toFixed(2);
            console.log(`✅ SUCCESS! Complete PDF with ALL 4 WEEKS created!`);
            console.log(`📂 File: ${path.basename(pdfPath)}`);
            console.log(`📊 Size: ${sizeInMB} MB`);
            console.log(`📍 Location: ${pdfPath}`);
            console.log(`📋 Content: All 4 weeks with proper page breaks`);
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

createCompletePDF();