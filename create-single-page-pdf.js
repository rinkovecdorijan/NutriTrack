import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createSinglePagePDF() {
    let browser;
    try {
        console.log('🚀 Creating SINGLE PAGE PDF with all 4 weeks...');
        
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            timeout: 60000
        });
        
        const page = await browser.newPage();
        
        // Set large viewport for single page layout
        await page.setViewport({ width: 1800, height: 1200 });
        
        const htmlPath = path.resolve(__dirname, 'meal-plan-single-page.html');
        console.log(`📄 Loading single-page layout...`);
        
        const htmlContent = fs.readFileSync(htmlPath, 'utf8');
        await page.setContent(htmlContent, { 
            waitUntil: ['load', 'domcontentloaded'],
            timeout: 30000 
        });
        
        // Wait for layout to render
        console.log('⏳ Waiting for layout to render...');
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        console.log('🖨️ Generating single-page PDF...');
        const pdfPath = path.join(__dirname, 'MEAL-PLAN-SINGLE-PAGE.pdf');
        
        const pdfOptions = {
            path: pdfPath,
            format: 'A3',
            landscape: true,
            printBackground: true,
            margin: { 
                top: '3mm', 
                right: '3mm', 
                bottom: '3mm', 
                left: '3mm' 
            },
            preferCSSPageSize: false,
            displayHeaderFooter: false,
            scale: 1.0
        };
        
        await page.pdf(pdfOptions);
        
        await browser.close();
        browser = null;
        
        if (fs.existsSync(pdfPath)) {
            const stats = fs.statSync(pdfPath);
            const sizeInMB = (stats.size / 1024 / 1024).toFixed(2);
            console.log(`✅ SUCCESS! SINGLE PAGE PDF created!`);
            console.log(`📂 File: ${path.basename(pdfPath)}`);
            console.log(`📊 Size: ${sizeInMB} MB`);
            console.log(`📍 Location: ${pdfPath}`);
            console.log(`📋 Layout: All 4 weeks on ONE PAGE (2x2 grid)`);
            console.log(`🎯 Perfect for printing and overview!`);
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

createSinglePagePDF();