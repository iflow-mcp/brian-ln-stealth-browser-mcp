#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastmcp_1 = require("fastmcp");
const zod_1 = require("zod");
const playwright_extra_1 = require("playwright-extra");
const puppeteer_extra_plugin_stealth_1 = __importDefault(require("puppeteer-extra-plugin-stealth"));
// Add the stealth plugin to playwright
playwright_extra_1.chromium.use((0, puppeteer_extra_plugin_stealth_1.default)());
// Create a new FastMCP server
const server = new fastmcp_1.FastMCP({
    name: 'stealth-browser-mcp',
    version: '1.0.0'
});
// Add the screenshot tool
server.addTool({
    name: 'screenshot',
    description: 'Navigate to a URL and take a screenshot of the webpage',
    parameters: zod_1.z.object({
        url: zod_1.z.string().describe('URL to navigate to'),
        fullPage: zod_1.z.boolean().default(true).describe('Whether to take a screenshot of the full page'),
        selector: zod_1.z.string().optional().describe('CSS selector to screenshot a specific element'),
        headless: zod_1.z.boolean().default(true).describe('Whether to run browser in headless mode (default) or visible mode')
    }),
    execute: async ({ url, fullPage = true, selector, headless = true }) => {
        // Launch browser with stealth mode
        const browser = await playwright_extra_1.chromium.launch({ headless });
        try {
            const page = await browser.newPage();
            // Navigate to the URL
            console.error(`Navigating to ${url}...`);
            await page.goto(url, { waitUntil: 'networkidle' });
            // Take the screenshot
            const screenshotOptions = { fullPage };
            let screenshot;
            if (selector) {
                // Screenshot specific element if selector is provided
                const element = await page.$(selector);
                if (element) {
                    screenshot = await element.screenshot();
                }
                else {
                    throw new Error(`Element with selector '${selector}' not found`);
                }
            }
            else {
                // Screenshot entire page
                screenshot = await page.screenshot(screenshotOptions);
            }
            // Return screenshot as base64 data with content type
            return {
                content: [
                    {
                        type: 'image',
                        data: screenshot.toString('base64'),
                        mimeType: 'image/png'
                    }
                ]
            };
        }
        finally {
            await browser.close();
        }
    }
});
// Start the server with STDIO transport
server.start({ transportType: 'stdio' }).then(() => {
    console.error('MCP server started and waiting for commands...');
}).catch(error => {
    console.error('Failed to start MCP server:', error);
});
//# sourceMappingURL=index.js.map