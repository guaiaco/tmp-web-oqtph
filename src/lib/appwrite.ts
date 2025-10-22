import { Client, Account, Databases, Storage, ID, Models } from 'appwrite';

// Initialize the Appwrite client with environment variables
const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1')
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '67d425e9002390fde6f2');

// Initialize Appwrite services
export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

// Helper function to get image URL using Appwrite's storage service
export const getImageUrl = (fileId: string): string => {
  if (!fileId) return '';
  
  // Ensure fileId doesn't have any leading/trailing spaces or quotes
  const cleanFileId = fileId.trim().replace(/^['"]|['"]$/g, '');
  
  if (!cleanFileId) return '';
  
  try {
    // Use Appwrite's storage.getFileView method
    const url = storage.getFileView('67e5b64800220dcbad43', cleanFileId);
    
    // For debugging
    console.log('Generated image URL:', url);
    
    return url.toString();
  } catch (error) {
    console.error('Error generating image URL:', error);
    return '';
  }
};

// Bucket IDs
export const PUBLIC_EVENTS_BUCKET_ID = '67e5b64800220dcbad43';

export { ID };

// Constants
export const EVENTS_DATABASE_ID = '67e1fc41003d27ecf898';
export const PUBLIC_EVENTS_COLLECTION_ID = '67e1fc54000aed1430bc';
export const FAVORITES_COLLECTION_ID = '67e1fc54000aed1430bc';

// Initialize Appwrite and check connection
export const initAppwrite = async (): Promise<{
  client: Client;
  account: Account;
  databases: Databases;
  session: Models.Session | null;
}> => {
  try {
    // Try to get the current session to verify the connection
    const session = await account.getSession('current').catch(() => null);
    console.log('Appwrite initialized successfully');
    return { client, account, databases, session };
  } catch (error) {
    console.error('Failed to initialize Appwrite:', error);
    throw new Error('Failed to connect to Appwrite. Please check your configuration.');
  }
};
