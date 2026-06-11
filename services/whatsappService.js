const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcodeTerminal = require('qrcode-terminal');

let client;
let isInitializing = false; 

/**
 * Initialize WhatsApp Client and handle Socket.io events
 */
const initWhatsApp = (io) => {
    // Prevent multiple initializations
    if (client || isInitializing) return; 

    isInitializing = true;

    client = new Client({
        authStrategy: new LocalAuth({
            dataPath: './sessions' // Explicitly define session storage path
        }), 
        puppeteer: {
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage', // Added for better performance on Linux
                '--disable-extensions'
            ]
        }
    });

    // Handle QR code generation
    client.on('qr', (qr) => {
        console.log('📱 [', new Date().toLocaleTimeString(), '] New QR Code Generated');
        qrcodeTerminal.generate(qr, { small: true });
        io.emit('whatsapp-qr', qr); // Send QR to Frontend via Socket
    });

    // Handle connection success
    client.on('ready', () => {
        isInitializing = false;
        console.log('✅ WhatsApp is ready and connected!');
        io.emit('whatsapp-status', { connected: true, message: 'WhatsApp Ready' });
    });

    client.on('authenticated', () => {
        console.log('🔐 Authenticated! Session saved.');
    });

    client.on('auth_failure', (msg) => {
        isInitializing = false;
        console.error('❌ Authentication Failure:', msg);
        io.emit('whatsapp-status', { connected: false, message: 'Auth Failed' });
    });

    // Handle disconnection and cleanup
    client.on('disconnected', async (reason) => {
        isInitializing = false;
        console.log('❌ WhatsApp Disconnected:', reason);
        io.emit('whatsapp-status', { connected: false, message: 'Disconnected' });
        
        try {
            await client.destroy();
        } catch (e) {
            console.error("Cleanup error:", e);
        }
        client = null;
    });

    client.initialize();
};

/**
 * Global function to send automated messages
 */
const sendWhatsAppMsg = async (number, message) => {
    try {
        // Check if client is initialized and ready
        if (!client || isInitializing) {
            throw new Error("WhatsApp client is starting or not initialized");
        }
        
        // Format number for Bangladesh context
        let formattedNumber = number.replace(/\D/g, ''); 
        if (!formattedNumber.startsWith('88')) {
            formattedNumber = '88' + formattedNumber;
        }
        
        // Append WhatsApp suffix
        const chatId = `${formattedNumber}@c.us`;
        
        const response = await client.sendMessage(chatId, message);
        console.log(`✉️ Message sent to ${formattedNumber}`);
        return { success: true, response };
    } catch (error) {
        console.error('❌ Error sending message:', error);
        return { success: false, error: error.message };
    }
};

module.exports = { initWhatsApp, sendWhatsAppMsg };