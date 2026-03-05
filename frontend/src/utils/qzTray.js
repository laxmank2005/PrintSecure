import qz from 'qz-tray';

// QZ Tray connection state
let isConnected = false;
let connectionAttempted = false;

// For local development: Allow unsigned connections
// For production: Use proper certificates from https://qz.io/
qz.security.setCertificatePromise(function(resolve) {
  resolve(); // Allow unsigned
});

qz.security.setSignaturePromise(function(toSign) {
  return function(resolve) {
    resolve(); // Allow unsigned
  };
});

/**
 * Initialize QZ Tray connection
 * SAFE: Returns false if QZ not installed, doesn't break app
 */
export async function initQZ() {
  try {
    // Always try to connect if not active
    if (!qz.websocket.isActive()) {
      console.log('🔌 Connecting to QZ Tray...');
      await qz.websocket.connect({ retries: 3, delay: 1 });
      console.log('✅ QZ Tray websocket connected');
    }
    
    isConnected = true;
    connectionAttempted = true;
    console.log('✅ QZ Tray ready for printing');
    return true;
  } catch (error) {
    console.warn('⚠️ QZ Tray not available:', error.message);
    console.warn('💡 Make sure QZ Tray is running on your computer');
    console.warn('📥 Download from: https://qz.io/download/');
    isConnected = false;
    connectionAttempted = true;
    return false;
  }
}

/**
 * Check if QZ Tray is available
 */
export function isQZAvailable() {
  return isConnected;
}

/**
 * Get list of available printers
 * SAFE: Returns empty array if QZ fails
 */
export async function getPrinters() {
  try {
    if (!isConnected) {
      await initQZ();
    }
    
    if (!isConnected) {
      return [];
    }
    
    const printers = await qz.printers.find();
    console.log('Available printers:', printers);
    return printers;
  } catch (error) {
    console.error('Failed to get printers:', error);
    return [];
  }
}

/**
 * Get default printer
 * SAFE: Returns null if QZ fails
 */
export async function getDefaultPrinter() {
  try {
    if (!isConnected) {
      await initQZ();
    }
    
    if (!isConnected) {
      return null;
    }
    
    const printer = await qz.printers.getDefault();
    console.log('Default printer:', printer);
    return printer;
  } catch (error) {
    console.error('Failed to get default printer:', error);
    return null;
  }
}

/**
 * Print document using QZ Tray
 * SAFE: Returns false if fails, caller handles fallback
 * 
 * @param {Blob} fileBlob - Document blob from Supabase
 * @param {string} fileName - Original file name
 * @param {object} settings - Print settings {copies, isColor, isDoubleSided}
 * @param {string} printerName - Target printer name (optional, uses default)
 * @returns {Promise<boolean>} Success status
 */
export async function printWithQZ(fileBlob, fileName, settings = {}, printerName = null) {
  try {
    console.log('🖨️ Starting QZ print job...');
    console.log('📄 File:', fileName);
    console.log('📦 Blob size:', fileBlob?.size, 'bytes');
    console.log('⚙️ Settings:', settings);
    
    // Validate inputs
    if (!fileBlob || fileBlob.size === 0) {
      throw new Error('Invalid file blob');
    }
    
    // Ensure QZ is connected - FORCE reconnect if needed
    console.log('🔍 Checking QZ connection...');
    if (!qz.websocket.isActive()) {
      console.log('⚠️ QZ not active, reconnecting...');
      const connected = await initQZ();
      if (!connected) {
        throw new Error('QZ Tray not available - is it running?');
      }
    } else {
      console.log('✅ QZ websocket is active');
    }
    
    // Get printer
    console.log('🖨️ Getting printer...');
    const printer = printerName || await getDefaultPrinter();
    if (!printer) {
      throw new Error('No printer available');
    }
    console.log('✅ Using printer:', printer);
    
    // Convert blob to base64
    console.log('🔄 Converting blob to base64...');
    const base64 = await blobToBase64(fileBlob);
    console.log('✅ Base64 conversion complete, length:', base64.length);
    
    // Determine file type
    const fileType = fileName.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image';
    console.log('📋 File type:', fileType);
    
    // Configure print job
    const config = qz.configs.create(printer);
    console.log('⚙️ Print config created');
    
    // Prepare print data based on file type
    let printData;
    if (fileType === 'pdf') {
      printData = [{
        type: 'pixel',
        format: 'pdf',
        flavor: 'base64',
        data: base64,
        options: {
          copies: settings?.copies || 1,
          colorType: settings?.isColor ? 'color' : 'grayscale',
          duplex: settings?.isDoubleSided ? 'long-edge' : 'none',
        }
      }];
    } else {
      printData = [{
        type: 'pixel',
        format: 'image',
        flavor: 'base64',
        data: base64,
        options: {
          copies: settings?.copies || 1,
        }
      }];
    }
    
    console.log('📤 Sending to printer with config:', printData[0].options);
    
    // Send to printer
    await qz.print(config, printData);
    
    console.log('✅✅✅ QZ Tray print successful!');
    return true;
    
  } catch (error) {
    console.error('❌ QZ Tray print failed:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      isConnected,
      websocketActive: qz.websocket.isActive()
    });
    return false;
  }
}

/**
 * Convert Blob to Base64
 */
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result.split(',')[1]; // Remove data:*/*;base64, prefix
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Disconnect QZ Tray
 * SAFE: Doesn't throw errors
 */
export async function disconnectQZ() {
  try {
    if (qz.websocket.isActive()) {
      await qz.websocket.disconnect();
    }
    isConnected = false;
    connectionAttempted = false;
  } catch (error) {
    console.warn('QZ disconnect warning:', error);
  }
}
