import { 
  mockDocuments,
  getDocumentsByFolder,
  getRecentDocuments,
  getStarredDocuments,
  getDocumentById,
  searchDocuments,
  getBreadcrumbsForDocument,
  getDocumentsByType
} from '../utils/mockData';
import type { Document } from '../utils/mockData';
import { v4 as uuidv4 } from 'uuid';

export type { Document };

export interface DocumentFolder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  isFolder: true;
  path: string;
}

// This is a mock service that simulates API calls
const documentService = {
  getAllDocuments: async () => {
    return Promise.resolve(mockDocuments);
  },

  getDocumentsByFolder: async (folderId: string | null) => {
    return Promise.resolve(getDocumentsByFolder(folderId));
  },

  getDocumentById: async (id: string) => {
    const document = getDocumentById(id);
    if (!document) {
      throw new Error('Document not found');
    }
    return Promise.resolve(document);
  },

  createDocument: async (document: Partial<Document>) => {
    const newDocument: Document = {
      id: uuidv4(),
      name: document.name || 'Untitled Document',
      type: document.type || 'unknown',
      size: document.size || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      parentId: document.parentId || null,
      createdBy: 'Administrator', // In a real app, this would be the current user
      isFolder: document.isFolder || false,
      starred: document.starred || false,
      path: document.path || '/' + (document.name || 'Untitled Document'),
      content: document.content,
      url: document.url
    };

    // In a real app, this would be sent to the server
    mockDocuments.push(newDocument);
    return Promise.resolve(newDocument);
  },

  updateDocument: async (id: string, document: Partial<Document>) => {
    const existingDocIndex = mockDocuments.findIndex(doc => doc.id === id);
    
    if (existingDocIndex === -1) {
      throw new Error('Document not found');
    }

    const updatedDocument = {
      ...mockDocuments[existingDocIndex],
      ...document,
      updatedAt: new Date().toISOString()
    };

    // Update the mock data
    mockDocuments[existingDocIndex] = updatedDocument;

    return Promise.resolve(updatedDocument);
  },

  deleteDocument: async (id: string) => {
    const existingDocIndex = mockDocuments.findIndex(doc => doc.id === id);
    
    if (existingDocIndex === -1) {
      throw new Error('Document not found');
    }

    // In a real application, we would also delete all children recursively
    const deletedDocument = mockDocuments.splice(existingDocIndex, 1)[0];
    
    return Promise.resolve(deletedDocument);
  },

  uploadDocument: async (file: File, parentId: string | null) => {
    // Simulate a file upload delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Create a URL for the file (in a real app, this would be a server URL)
    const url = URL.createObjectURL(file);

    const newDocument: Document = {
      id: uuidv4(),
      name: file.name,
      type: file.name.split('.').pop() || 'unknown',
      size: file.size,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      parentId: parentId,
      createdBy: 'Administrator', // In a real app, this would be the current user
      isFolder: false,
      starred: false,
      path: parentId ? `/${file.name}` : `/${file.name}`, // This would be constructed properly in a real app
      url: url
    };

    // Add to mock data
    mockDocuments.push(newDocument);

    return Promise.resolve(newDocument);
  },

  createFolder: async (name: string, parentId: string | null) => {
    const newFolder: Document = {
      id: uuidv4(),
      name: name,
      type: 'folder',
      size: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      parentId: parentId,
      createdBy: 'Administrator', // In a real app, this would be the current user
      isFolder: true,
      starred: false,
      path: parentId ? `/${name}` : `/${name}`, // This would be constructed properly in a real app
    };

    // Add to mock data
    mockDocuments.push(newFolder);

    return Promise.resolve(newFolder);
  },

  searchDocuments: async (query: string) => {
    return Promise.resolve(searchDocuments(query));
  },

  starDocument: async (id: string, starred: boolean) => {
    const existingDocIndex = mockDocuments.findIndex(doc => doc.id === id);
    
    if (existingDocIndex === -1) {
      throw new Error('Document not found');
    }

    mockDocuments[existingDocIndex].starred = starred;
    mockDocuments[existingDocIndex].updatedAt = new Date().toISOString();

    return Promise.resolve(mockDocuments[existingDocIndex]);
  },

  shareDocument: async (id: string, userIds: string[]) => {
    // In a real app, this would update sharing permissions in the database
    return Promise.resolve({ success: true, message: "Document shared successfully" });
  },

  getRecentDocuments: async () => {
    return Promise.resolve(getRecentDocuments());
  },

  getStarredDocuments: async () => {
    return Promise.resolve(getStarredDocuments());
  },

  getDocumentsByType: async (type: string) => {
    return Promise.resolve(getDocumentsByType(type));
  },

  getBreadcrumbsForDocument: async (document: Document) => {
    return Promise.resolve(getBreadcrumbsForDocument(document));
  }
};

export default documentService;