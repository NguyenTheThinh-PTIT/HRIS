import { v4 as uuidv4 } from 'uuid';

// Document interface
export interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  createdAt: string;
  updatedAt: string;
  parentId: string | null;
  createdBy: string;
  isFolder: boolean;
  starred: boolean;
  path: string;
  content?: string;
  url?: string;
}

// Mock user data
export const mockUsers = [
  {
    id: '1',
    username: 'admin',
    fullName: 'Administrator',
    email: 'admin@example.com',
    avatar: 'https://zos.alipayobjects.com/rmsportal/ODTLcjxAfvqbxHnVXCYX.png',
    role: 'admin'
  },
  {
    id: '2',
    username: 'user1',
    fullName: 'Nguyễn Văn A',
    email: 'nguyenvana@example.com',
    avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
    role: 'user'
  },
  {
    id: '3',
    username: 'user2',
    fullName: 'Trần Thị B',
    email: 'tranthib@example.com',
    avatar: 'https://randomuser.me/api/portraits/women/2.jpg',
    role: 'user'
  },
  {
    id: '4',
    username: 'user3',
    fullName: 'Lê Văn C',
    email: 'levanc@example.com',
    avatar: 'https://randomuser.me/api/portraits/men/3.jpg',
    role: 'user'
  },
  {
    id: '5',
    username: 'user4',
    fullName: 'Phạm Thị D',
    email: 'phamthid@example.com',
    avatar: 'https://randomuser.me/api/portraits/women/4.jpg',
    role: 'user'
  },
];

// Mock team data
export const mockTeams = [
  {
    id: '1',
    name: 'Ban Lãnh Đạo',
    description: 'Nhóm quản lý cấp cao',
    members: ['1', '2']
  },
  {
    id: '2',
    name: 'Phòng Kỹ Thuật',
    description: 'Nhóm phát triển và hỗ trợ kỹ thuật',
    members: ['3', '4']
  },
  {
    id: '3',
    name: 'Phòng Marketing',
    description: 'Nhóm tiếp thị và truyền thông',
    members: ['5']
  },
  {
    id: '4',
    name: 'Nhóm Dự Án A',
    description: 'Nhóm làm việc trên dự án A',
    members: ['2', '3', '4']
  },
];

// Create mock folder structure with documents
const generateMockDocuments = (): Document[] => {
  // Root folders
  const rootFolders: Document[] = [
    {
      id: 'folder-1',
      name: 'Tài liệu quản lý',
      type: 'folder',
      size: 0,
      createdAt: '2025-01-15T08:30:00Z',
      updatedAt: '2025-04-20T10:15:00Z',
      parentId: null,
      createdBy: 'Administrator',
      isFolder: true,
      starred: true,
      path: '/Tài liệu quản lý'
    },
    {
      id: 'folder-2',
      name: 'Dự án',
      type: 'folder',
      size: 0,
      createdAt: '2025-02-01T09:45:00Z',
      updatedAt: '2025-04-25T14:20:00Z',
      parentId: null,
      createdBy: 'Administrator',
      isFolder: true,
      starred: false,
      path: '/Dự án'
    },
    {
      id: 'folder-3',
      name: 'Tài liệu đào tạo',
      type: 'folder',
      size: 0,
      createdAt: '2025-01-10T14:00:00Z',
      updatedAt: '2025-03-15T11:30:00Z',
      parentId: null,
      createdBy: 'Nguyễn Văn A',
      isFolder: true,
      starred: false,
      path: '/Tài liệu đào tạo'
    },
    {
      id: 'folder-4',
      name: 'Tài liệu cá nhân',
      type: 'folder',
      size: 0,
      createdAt: '2025-03-05T16:20:00Z',
      updatedAt: '2025-04-10T09:00:00Z',
      parentId: null,
      createdBy: 'Administrator',
      isFolder: true,
      starred: true,
      path: '/Tài liệu cá nhân'
    },
  ];

  // Subfolders for "Tài liệu quản lý"
  const managementSubfolders: Document[] = [
    {
      id: 'folder-1-1',
      name: 'Quy trình làm việc',
      type: 'folder',
      size: 0,
      createdAt: '2025-01-16T10:30:00Z',
      updatedAt: '2025-03-22T13:45:00Z',
      parentId: 'folder-1',
      createdBy: 'Administrator',
      isFolder: true,
      starred: false,
      path: '/Tài liệu quản lý/Quy trình làm việc'
    },
    {
      id: 'folder-1-2',
      name: 'Báo cáo',
      type: 'folder',
      size: 0,
      createdAt: '2025-01-20T11:15:00Z',
      updatedAt: '2025-04-18T15:30:00Z',
      parentId: 'folder-1',
      createdBy: 'Administrator',
      isFolder: true,
      starred: false,
      path: '/Tài liệu quản lý/Báo cáo'
    },
  ];

  // Subfolders for "Dự án"
  const projectSubfolders: Document[] = [
    {
      id: 'folder-2-1',
      name: 'Dự án A',
      type: 'folder',
      size: 0,
      createdAt: '2025-02-05T08:45:00Z',
      updatedAt: '2025-04-01T10:00:00Z',
      parentId: 'folder-2',
      createdBy: 'Nguyễn Văn A',
      isFolder: true,
      starred: true,
      path: '/Dự án/Dự án A'
    },
    {
      id: 'folder-2-2',
      name: 'Dự án B',
      type: 'folder',
      size: 0,
      createdAt: '2025-02-10T14:30:00Z',
      updatedAt: '2025-03-28T16:15:00Z',
      parentId: 'folder-2',
      createdBy: 'Trần Thị B',
      isFolder: true,
      starred: false,
      path: '/Dự án/Dự án B'
    },
    {
      id: 'folder-2-3',
      name: 'Dự án C',
      type: 'folder',
      size: 0,
      createdAt: '2025-03-01T09:20:00Z',
      updatedAt: '2025-04-15T11:45:00Z',
      parentId: 'folder-2',
      createdBy: 'Lê Văn C',
      isFolder: true,
      starred: false,
      path: '/Dự án/Dự án C'
    },
  ];

  // Documents in "Quy trình làm việc" folder
  const workflowDocuments: Document[] = [
    {
      id: 'doc-1',
      name: 'Quy trình quản lý công việc.pdf',
      type: 'pdf',
      size: 2564738,
      createdAt: '2025-01-17T09:00:00Z',
      updatedAt: '2025-03-10T11:20:00Z',
      parentId: 'folder-1-1',
      createdBy: 'Administrator',
      isFolder: false,
      starred: true,
      path: '/Tài liệu quản lý/Quy trình làm việc/Quy trình quản lý công việc.pdf',
      url: 'https://www.africau.edu/images/default/sample.pdf'
    },
    {
      id: 'doc-2',
      name: 'Hướng dẫn sử dụng hệ thống.docx',
      type: 'docx',
      size: 1845291,
      createdAt: '2025-01-18T14:45:00Z',
      updatedAt: '2025-02-25T10:30:00Z',
      parentId: 'folder-1-1',
      createdBy: 'Administrator',
      isFolder: false,
      starred: false,
      path: '/Tài liệu quản lý/Quy trình làm việc/Hướng dẫn sử dụng hệ thống.docx',
      url: 'https://example.com/huongdan.docx'
    },
    {
      id: 'doc-3',
      name: 'Quy trình đánh giá nhân viên.pdf',
      type: 'pdf',
      size: 1258964,
      createdAt: '2025-01-20T11:30:00Z',
      updatedAt: '2025-03-15T13:45:00Z',
      parentId: 'folder-1-1',
      createdBy: 'Nguyễn Văn A',
      isFolder: false,
      starred: false,
      path: '/Tài liệu quản lý/Quy trình làm việc/Quy trình đánh giá nhân viên.pdf',
      url: 'https://www.africau.edu/images/default/sample.pdf'
    },
  ];

  // Documents in "Báo cáo" folder
  const reportDocuments: Document[] = [
    {
      id: 'doc-4',
      name: 'Báo cáo Q1-2025.xlsx',
      type: 'xlsx',
      size: 958462,
      createdAt: '2025-04-10T08:15:00Z',
      updatedAt: '2025-04-15T14:30:00Z',
      parentId: 'folder-1-2',
      createdBy: 'Administrator',
      isFolder: false,
      starred: true,
      path: '/Tài liệu quản lý/Báo cáo/Báo cáo Q1-2025.xlsx',
      url: 'https://example.com/q1report.xlsx'
    },
    {
      id: 'doc-5',
      name: 'Kế hoạch kinh doanh 2025.pptx',
      type: 'pptx',
      size: 3254871,
      createdAt: '2025-01-05T10:00:00Z',
      updatedAt: '2025-02-20T09:45:00Z',
      parentId: 'folder-1-2',
      createdBy: 'Nguyễn Văn A',
      isFolder: false,
      starred: false,
      path: '/Tài liệu quản lý/Báo cáo/Kế hoạch kinh doanh 2025.pptx',
      url: 'https://example.com/kehoach.pptx'
    },
    {
      id: 'doc-6',
      name: 'Phân tích thị trường.pdf',
      type: 'pdf',
      size: 4125963,
      createdAt: '2025-02-15T13:20:00Z',
      updatedAt: '2025-03-05T11:10:00Z',
      parentId: 'folder-1-2',
      createdBy: 'Trần Thị B',
      isFolder: false,
      starred: false,
      path: '/Tài liệu quản lý/Báo cáo/Phân tích thị trường.pdf',
      url: 'https://www.africau.edu/images/default/sample.pdf'
    },
  ];

  // Documents in "Dự án A" folder
  const projectADocuments: Document[] = [
    {
      id: 'doc-7',
      name: 'Kế hoạch dự án A.docx',
      type: 'docx',
      size: 1542368,
      createdAt: '2025-02-06T09:30:00Z',
      updatedAt: '2025-03-10T14:15:00Z',
      parentId: 'folder-2-1',
      createdBy: 'Nguyễn Văn A',
      isFolder: false,
      starred: true,
      path: '/Dự án/Dự án A/Kế hoạch dự án A.docx',
      url: 'https://example.com/kehoachA.docx'
    },
    {
      id: 'doc-8',
      name: 'Thiết kế hệ thống.jpg',
      type: 'jpg',
      size: 2845632,
      createdAt: '2025-02-08T11:45:00Z',
      updatedAt: '2025-02-08T11:45:00Z',
      parentId: 'folder-2-1',
      createdBy: 'Lê Văn C',
      isFolder: false,
      starred: false,
      path: '/Dự án/Dự án A/Thiết kế hệ thống.jpg',
      url: 'https://picsum.photos/800/600'
    },
    {
      id: 'doc-9',
      name: 'Báo cáo tiến độ.xlsx',
      type: 'xlsx',
      size: 857496,
      createdAt: '2025-03-20T15:00:00Z',
      updatedAt: '2025-04-01T09:30:00Z',
      parentId: 'folder-2-1',
      createdBy: 'Nguyễn Văn A',
      isFolder: false,
      starred: false,
      path: '/Dự án/Dự án A/Báo cáo tiến độ.xlsx',
      url: 'https://example.com/baocao.xlsx'
    },
  ];

  // Documents in "Dự án B" folder
  const projectBDocuments: Document[] = [
    {
      id: 'doc-10',
      name: 'Tài liệu yêu cầu.pdf',
      type: 'pdf',
      size: 1954268,
      createdAt: '2025-02-12T10:20:00Z',
      updatedAt: '2025-03-01T13:40:00Z',
      parentId: 'folder-2-2',
      createdBy: 'Trần Thị B',
      isFolder: false,
      starred: false,
      path: '/Dự án/Dự án B/Tài liệu yêu cầu.pdf',
      url: 'https://www.africau.edu/images/default/sample.pdf'
    },
    {
      id: 'doc-11',
      name: 'Logo dự án.png',
      type: 'png',
      size: 548632,
      createdAt: '2025-02-15T14:30:00Z',
      updatedAt: '2025-02-15T14:30:00Z',
      parentId: 'folder-2-2',
      createdBy: 'Phạm Thị D',
      isFolder: false,
      starred: true,
      path: '/Dự án/Dự án B/Logo dự án.png',
      url: 'https://picsum.photos/200/200'
    },
  ];

  // Documents in "Dự án C" folder
  const projectCDocuments: Document[] = [
    {
      id: 'doc-12',
      name: 'Kế hoạch triển khai.docx',
      type: 'docx',
      size: 1358497,
      createdAt: '2025-03-02T09:15:00Z',
      updatedAt: '2025-03-25T11:30:00Z',
      parentId: 'folder-2-3',
      createdBy: 'Lê Văn C',
      isFolder: false,
      starred: false,
      path: '/Dự án/Dự án C/Kế hoạch triển khai.docx',
      url: 'https://example.com/kehoachtrienkhai.docx'
    },
    {
      id: 'doc-13',
      name: 'Ngân sách dự án.xlsx',
      type: 'xlsx',
      size: 789542,
      createdAt: '2025-03-05T10:45:00Z',
      updatedAt: '2025-04-10T14:20:00Z',
      parentId: 'folder-2-3',
      createdBy: 'Administrator',
      isFolder: false,
      starred: true,
      path: '/Dự án/Dự án C/Ngân sách dự án.xlsx',
      url: 'https://example.com/budget.xlsx'
    },
    {
      id: 'doc-14',
      name: 'Bản vẽ kỹ thuật.pdf',
      type: 'pdf',
      size: 6584213,
      createdAt: '2025-03-10T13:30:00Z',
      updatedAt: '2025-03-10T13:30:00Z',
      parentId: 'folder-2-3',
      createdBy: 'Lê Văn C',
      isFolder: false,
      starred: false,
      path: '/Dự án/Dự án C/Bản vẽ kỹ thuật.pdf',
      url: 'https://www.africau.edu/images/default/sample.pdf'
    },
  ];

  // Documents in "Tài liệu đào tạo" folder
  const trainingDocuments: Document[] = [
    {
      id: 'doc-15',
      name: 'Tài liệu hướng dẫn nhân viên mới.pdf',
      type: 'pdf',
      size: 2854632,
      createdAt: '2025-01-12T09:45:00Z',
      updatedAt: '2025-02-20T11:15:00Z',
      parentId: 'folder-3',
      createdBy: 'Nguyễn Văn A',
      isFolder: false,
      starred: true,
      path: '/Tài liệu đào tạo/Tài liệu hướng dẫn nhân viên mới.pdf',
      url: 'https://www.africau.edu/images/default/sample.pdf'
    },
    {
      id: 'doc-16',
      name: 'Khóa học kỹ năng lãnh đạo.pptx',
      type: 'pptx',
      size: 3547896,
      createdAt: '2025-01-15T13:20:00Z',
      updatedAt: '2025-03-01T10:45:00Z',
      parentId: 'folder-3',
      createdBy: 'Administrator',
      isFolder: false,
      starred: false,
      path: '/Tài liệu đào tạo/Khóa học kỹ năng lãnh đạo.pptx',
      url: 'https://example.com/leadership.pptx'
    },
    {
      id: 'doc-17',
      name: 'Quy trình đào tạo nội bộ.docx',
      type: 'docx',
      size: 1254789,
      createdAt: '2025-02-01T10:30:00Z',
      updatedAt: '2025-03-15T09:20:00Z',
      parentId: 'folder-3',
      createdBy: 'Trần Thị B',
      isFolder: false,
      starred: false,
      path: '/Tài liệu đào tạo/Quy trình đào tạo nội bộ.docx',
      url: 'https://example.com/training.docx'
    },
  ];

  // Documents in "Tài liệu cá nhân" folder
  const personalDocuments: Document[] = [
    {
      id: 'doc-18',
      name: 'Lịch làm việc cá nhân.xlsx',
      type: 'xlsx',
      size: 574123,
      createdAt: '2025-03-06T08:30:00Z',
      updatedAt: '2025-04-05T14:15:00Z',
      parentId: 'folder-4',
      createdBy: 'Administrator',
      isFolder: false,
      starred: true,
      path: '/Tài liệu cá nhân/Lịch làm việc cá nhân.xlsx',
      url: 'https://example.com/schedule.xlsx'
    },
    {
      id: 'doc-19',
      name: 'Ghi chú cuộc họp.docx',
      type: 'docx',
      size: 857412,
      createdAt: '2025-03-10T15:45:00Z',
      updatedAt: '2025-03-10T15:45:00Z',
      parentId: 'folder-4',
      createdBy: 'Administrator',
      isFolder: false,
      starred: false,
      path: '/Tài liệu cá nhân/Ghi chú cuộc họp.docx',
      url: 'https://example.com/meetingnotes.docx'
    },
    {
      id: 'doc-20',
      name: 'Ảnh hội nghị.jpg',
      type: 'jpg',
      size: 2145789,
      createdAt: '2025-03-20T11:30:00Z',
      updatedAt: '2025-03-20T11:30:00Z',
      parentId: 'folder-4',
      createdBy: 'Administrator',
      isFolder: false,
      starred: false,
      path: '/Tài liệu cá nhân/Ảnh hội nghị.jpg',
      url: 'https://picsum.photos/800/500'
    },
  ];

  // Root documents
  const rootDocuments: Document[] = [
    {
      id: 'doc-21',
      name: 'Quy định chung.pdf',
      type: 'pdf',
      size: 1574236,
      createdAt: '2025-01-02T10:00:00Z',
      updatedAt: '2025-02-15T13:45:00Z',
      parentId: null,
      createdBy: 'Administrator',
      isFolder: false,
      starred: true,
      path: '/Quy định chung.pdf',
      url: 'https://www.africau.edu/images/default/sample.pdf'
    },
    {
      id: 'doc-22',
      name: 'Thông báo quan trọng.docx',
      type: 'docx',
      size: 547821,
      createdAt: '2025-02-10T09:30:00Z',
      updatedAt: '2025-03-05T11:20:00Z',
      parentId: null,
      createdBy: 'Nguyễn Văn A',
      isFolder: false,
      starred: false,
      path: '/Thông báo quan trọng.docx',
      url: 'https://example.com/announcement.docx'
    },
    {
      id: 'doc-23',
      name: 'Lịch nghỉ lễ 2025.xlsx',
      type: 'xlsx',
      size: 354789,
      createdAt: '2025-01-05T14:15:00Z',
      updatedAt: '2025-01-20T10:45:00Z',
      parentId: null,
      createdBy: 'Administrator',
      isFolder: false,
      starred: false,
      path: '/Lịch nghỉ lễ 2025.xlsx',
      url: 'https://example.com/holidays.xlsx'
    },
  ];

  return [
    ...rootFolders,
    ...managementSubfolders,
    ...projectSubfolders,
    ...workflowDocuments,
    ...reportDocuments,
    ...projectADocuments,
    ...projectBDocuments,
    ...projectCDocuments,
    ...trainingDocuments,
    ...personalDocuments,
    ...rootDocuments
  ];
};

// Export mock document data
export const mockDocuments = generateMockDocuments();

// Function to get documents by folder ID
export const getDocumentsByFolder = (folderId: string | null): Document[] => {
  return mockDocuments.filter(doc => doc.parentId === folderId);
};

// Function to get recent documents (last 10 updated)
export const getRecentDocuments = (): Document[] => {
  return [...mockDocuments]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 10);
};

// Function to get starred documents
export const getStarredDocuments = (): Document[] => {
  return mockDocuments.filter(doc => doc.starred);
};

// Function to get document by ID
export const getDocumentById = (id: string): Document | undefined => {
  return mockDocuments.find(doc => doc.id === id);
};

// Helper function to build breadcrumbs for a document
export const getBreadcrumbsForDocument = (document: Document): { id: string | null; name: string }[] => {
  const breadcrumbs: { id: string | null; name: string }[] = [{ id: null, name: 'Root' }];
  
  if (!document.path) return breadcrumbs;
  
  const pathParts = document.path.split('/').filter(Boolean);
  let currentPath = '';
  
  for (let i = 0; i < pathParts.length - 1; i++) {
    currentPath += '/' + pathParts[i];
    const folder = mockDocuments.find(doc => doc.path === currentPath && doc.isFolder);
    if (folder) {
      breadcrumbs.push({ id: folder.id, name: folder.name });
    }
  }
  
  // Add the current document/folder as the last breadcrumb if it's a folder
  if (document.isFolder) {
    breadcrumbs.push({ id: document.id, name: document.name });
  }
  
  return breadcrumbs;
};

// Function to get documents by type
export const getDocumentsByType = (type: string): Document[] => {
  return mockDocuments.filter(doc => !doc.isFolder && doc.type.toLowerCase() === type.toLowerCase());
};

// Function to search documents
export const searchDocuments = (query: string): Document[] => {
  const lowerQuery = query.toLowerCase();
  return mockDocuments.filter(doc => 
    doc.name.toLowerCase().includes(lowerQuery) || 
    (doc.path && doc.path.toLowerCase().includes(lowerQuery))
  );
};

// Mock function to simulate user service
export const userService = {
  getAllUsers: () => Promise.resolve(mockUsers),
  getUserById: (id: string) => Promise.resolve(mockUsers.find(user => user.id === id)),
};

// Mock function to simulate team service
export const teamService = {
  getAllTeams: () => Promise.resolve(mockTeams),
  getTeamById: (id: string) => Promise.resolve(mockTeams.find(team => team.id === id)),
  getTeamMembers: (teamId: string) => {
    const team = mockTeams.find(t => t.id === teamId);
    if (!team) return Promise.resolve([]);
    return Promise.resolve(team.members.map(memberId => mockUsers.find(user => user.id === memberId)).filter(Boolean));
  }
};
