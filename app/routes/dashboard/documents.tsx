import React, { useState, useEffect } from 'react';
import { 
  Layout, 
  Typography, 
  Button, 
  Space, 
  Input, 
  Card,
  Table,
  Tag,
  message,
  Drawer,
  Tabs,
  Menu,
  Dropdown,
  Modal,
  Form,
  Upload,
  Empty
} from 'antd';
import { 
  FilePdfOutlined, 
  FileWordOutlined, 
  FileExcelOutlined, 
  FileImageOutlined,
  FolderOutlined,
  FileTextOutlined,
  EyeOutlined, 
  DownloadOutlined,
  DeleteOutlined,
  EditOutlined,
  ShareAltOutlined,
  UploadOutlined,
  PlusOutlined,
  StarOutlined,
  StarFilled,
  SearchOutlined,
  MoreOutlined,
  FolderAddOutlined
} from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { mockDocuments, getDocumentsByFolder } from '../../utils/mockData';
import type { Document } from '../../utils/mockData';

import '../../styles/documents.css';
import '../../styles/dashboard.css';

const { Title, Paragraph, Text } = Typography;
const { Content, Sider } = Layout;
const { TabPane } = Tabs;
const { Dragger } = Upload;

// Format file size from bytes to human-readable format
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Format date
const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const DocumentsPage: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [viewerOpen, setViewerOpen] = useState<boolean>(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [uploadModalVisible, setUploadModalVisible] = useState<boolean>(false);
  const [createFolderVisible, setCreateFolderVisible] = useState<boolean>(false);
  const [folderName, setFolderName] = useState<string>('');
  const [searchText, setSearchText] = useState<string>('');

  // Load documents on component mount
  useEffect(() => {
    loadDocuments();
  }, [currentFolderId, activeTab]);
  // Load documents from the mock data
  const loadDocuments = () => {
    setLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      let docs: Document[] = [];
      
      if (activeTab === 'all') {
        // Get documents for the current folder
        docs = getDocumentsByFolder(currentFolderId);
      } else if (activeTab === 'recent') {
        // Get most recent documents (last 10 by update date)
        docs = [...mockDocuments]
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
          .slice(0, 10);
      } else if (activeTab === 'starred') {
        // Get starred documents
        docs = mockDocuments.filter(doc => doc.starred);
      } else if (activeTab === 'pdf') {
        // Get PDF documents
        docs = mockDocuments.filter(doc => doc.type === 'pdf');
      } else if (activeTab === 'documents') {
        // Get document files (docx, txt)
        docs = mockDocuments.filter(doc => ['docx', 'txt'].includes(doc.type));
      } else if (activeTab === 'spreadsheets') {
        // Get spreadsheet files (xlsx)
        docs = mockDocuments.filter(doc => doc.type === 'xlsx');
      } else if (activeTab === 'images') {
        // Get image files
        docs = mockDocuments.filter(doc => ['jpg', 'png', 'gif'].includes(doc.type));
      }

      // Filter by search text if provided
      if (searchText) {
        const searchLower = searchText.toLowerCase();
        docs = docs.filter(doc => doc.name.toLowerCase().includes(searchLower));
      }
      
      setDocuments(docs);
      setLoading(false);
    }, 500); // Simulate 500ms delay
  };

  // Handle folder click to navigate
  const handleFolderClick = (folderId: string) => {
    setCurrentFolderId(folderId);
  };

  // Handle document click to preview
  const handleDocumentClick = (document: Document) => {
    if (document.isFolder) {
      handleFolderClick(document.id);
    } else {
      setSelectedDocument(document);
      setViewerOpen(true);
    }
  };

  // Handle tab change
  const handleTabChange = (key: string) => {
    setActiveTab(key);
    setCurrentFolderId(null); // Reset to root when changing tabs
  };

  // Handle search
  const handleSearch = () => {
    loadDocuments();
  };

  // Handle creating a new folder
  const handleCreateFolder = () => {
    if (!folderName.trim()) {
      message.error('Vui lòng nhập tên thư mục');
      return;
    }

    // Create a new folder in the current location
    const newFolder: Document = {
      id: 'folder-' + Date.now(), // Generate a simple ID
      name: folderName,
      type: 'folder',
      size: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      parentId: currentFolderId,
      createdBy: 'Administrator',
      isFolder: true,
      starred: false,
      path: '/' + folderName
    };

    // Add to mock data
    mockDocuments.push(newFolder);
    setFolderName('');
    setCreateFolderVisible(false);
    loadDocuments();
    message.success('Đã tạo thư mục mới');
  };

  // Handle file upload
  const handleUpload = (info: any) => {
    if (info.file.status === 'done') {
      message.success(`${info.file.name} đã được tải lên thành công`);
      
      // Create a new document entry
      const newDoc: Document = {
        id: 'doc-' + Date.now(),
        name: info.file.name,
        type: info.file.name.split('.').pop() || 'unknown',
        size: info.file.size || 1024, // Mock size if not available
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        parentId: currentFolderId,
        createdBy: 'Administrator',
        isFolder: false,
        starred: false,
        path: '/' + info.file.name,
        url: URL.createObjectURL(info.file.originFileObj)
      };
      
      // Add to mock data
      mockDocuments.push(newDoc);
      loadDocuments();
    } else if (info.file.status === 'error') {
      message.error(`${info.file.name} tải lên thất bại.`);
    }
  };

  // Upload props configuration
  const uploadProps: UploadProps = {
    name: 'file',
    multiple: true,
    action: 'https://run.mocky.io/v3/435e224c-44fb-4773-9faf-380c5e6a2188', // Mock endpoint
    onChange: handleUpload,
    showUploadList: true
  };

  // Go back to parent folder
  const handleGoBack = () => {
    if (!currentFolderId) return;
    
    const currentFolder = mockDocuments.find(doc => doc.id === currentFolderId);
    if (currentFolder) {
      setCurrentFolderId(currentFolder.parentId);
    }
  };

  // Toggle star status
  const handleToggleStar = (document: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    const index = mockDocuments.findIndex(doc => doc.id === document.id);
    if (index !== -1) {
      mockDocuments[index].starred = !mockDocuments[index].starred;
      loadDocuments();
      message.success(
        mockDocuments[index].starred 
          ? 'Đã thêm vào danh sách yêu thích' 
          : 'Đã xóa khỏi danh sách yêu thích'
      );
    }
  };

  // Handle delete document
  const handleDeleteDocument = (document: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    Modal.confirm({
      title: 'Xác nhận xóa',
      content: `Bạn có chắc chắn muốn xóa ${document.isFolder ? 'thư mục' : 'tài liệu'} "${document.name}"?`,
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk() {
        const index = mockDocuments.findIndex(doc => doc.id === document.id);
        if (index !== -1) {
          mockDocuments.splice(index, 1);
          loadDocuments();
          message.success(`Đã xóa ${document.isFolder ? 'thư mục' : 'tài liệu'}`);
        }
      }
    });
  };

  // Get document icon based on type
  const getDocumentIcon = (type: string, starred: boolean = false) => {
    let icon;
    
    switch (type) {
      case 'folder':
        icon = <FolderOutlined style={{ color: '#faad14', fontSize: 20 }} />;
        break;
      case 'pdf':
        icon = <FilePdfOutlined style={{ color: '#f5222d', fontSize: 20 }} />;
        break;
      case 'docx':
      case 'doc':
        icon = <FileWordOutlined style={{ color: '#1890ff', fontSize: 20 }} />;
        break;
      case 'xlsx':
      case 'xls':
        icon = <FileExcelOutlined style={{ color: '#52c41a', fontSize: 20 }} />;
        break;
      case 'jpg':
      case 'png':
      case 'gif':
        icon = <FileImageOutlined style={{ color: '#f759ab', fontSize: 20 }} />;
        break;
      default:
        icon = <FileTextOutlined style={{ color: '#8c8c8c', fontSize: 20 }} />;
    }
    
    return (
      <Space>
        {icon}
        {starred && <StarFilled style={{ color: '#faad14', fontSize: 14 }} />}
      </Space>
    );
  };

  // Build the breadcrumb navigation
  const buildBreadcrumb = () => {
    const items = [
      <a key="root" onClick={() => setCurrentFolderId(null)}>
        Tài liệu
      </a>
    ];
    
    if (currentFolderId) {
      // Find the current folder
      const currentFolder = mockDocuments.find(doc => doc.id === currentFolderId);
      if (currentFolder) {
        items.push(
          <span key={currentFolder.id}>
            {currentFolder.name}
          </span>
        );
      }
    }
    
    return items;
  };

  // Render more actions dropdown menu
  const renderMoreActions = (document: Document) => (
    <Menu>
      {!document.isFolder && (
        <Menu.Item key="download" icon={<DownloadOutlined />}>
          Tải xuống
        </Menu.Item>
      )}
      <Menu.Item key="rename" icon={<EditOutlined />}>
        Đổi tên
      </Menu.Item>
      <Menu.Item key="share" icon={<ShareAltOutlined />}>
        Chia sẻ
      </Menu.Item>
      <Menu.Item 
        key="star" 
        icon={document.starred ? <StarFilled /> : <StarOutlined />}
        onClick={(e) => handleToggleStar(document, e as any)}
      >
        {document.starred ? 'Bỏ gắn sao' : 'Gắn sao'}
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item 
        key="delete" 
        icon={<DeleteOutlined />} 
        danger
        onClick={(e) => handleDeleteDocument(document, e as any)}
      >
        Xóa
      </Menu.Item>
    </Menu>
  );

  // Table columns for the documents list
  const columns = [
    {
      title: 'Tên',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Document) => (
        <Space>
          {getDocumentIcon(record.type, record.starred)}
          <a onClick={() => handleDocumentClick(record)}>{text}</a>
        </Space>
      ),
    },
    {
      title: 'Loại',
      dataIndex: 'type',
      key: 'type',
      render: (type: string, record: Document) => 
        record.isFolder ? 'Thư mục' : type.toUpperCase(),
    },
    {
      title: 'Kích thước',
      dataIndex: 'size',
      key: 'size',
      render: (size: number, record: Document) => 
        record.isFolder ? '-' : formatFileSize(size),
    },
    {
      title: 'Ngày sửa đổi',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (date: string) => formatDate(date),
    },
    {
      title: 'Người tạo',
      dataIndex: 'createdBy',
      key: 'createdBy',
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: any, record: Document) => (
        <Space size="middle">
          {!record.isFolder && (
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              onClick={() => handleDocumentClick(record)}
            />
          )}
          {!record.isFolder && (
            <Button type="text" icon={<DownloadOutlined />} />
          )}
          <Dropdown overlay={renderMoreActions(record)} trigger={['click']}>
            <Button type="text" icon={<MoreOutlined />} />
          </Dropdown>
        </Space>
      ),
    },
  ];

  return (
    <Card className="document-card">
      <div className="document-header">
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Title level={3} style={{ margin: 0 }}>
              <FilePdfOutlined style={{ marginRight: 8 }} />
              Tài liệu hệ thống
            </Title>
            <Space>
              <Input
                placeholder="Tìm kiếm tài liệu..."
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onPressEnter={handleSearch}
                style={{ width: 250 }}
              />
              <Button type="primary" onClick={handleSearch}>
                Tìm kiếm
              </Button>
            </Space>
          </Space>
          
          <Tabs activeKey={activeTab} onChange={handleTabChange}>
            <TabPane tab="Tất cả tài liệu" key="all" />
            <TabPane tab="Gần đây" key="recent" />
            <TabPane tab="Đã gắn sao" key="starred" />
            <TabPane tab="PDF" key="pdf" />
            <TabPane tab="Tài liệu văn bản" key="documents" />
            <TabPane tab="Bảng tính" key="spreadsheets" />
            <TabPane tab="Hình ảnh" key="images" />
          </Tabs>
          
          <Space>
            {currentFolderId && (
              <Button onClick={handleGoBack}>
                Quay lại
              </Button>
            )}
            <Button
              icon={<FolderAddOutlined />}
              onClick={() => setCreateFolderVisible(true)}
            >
              Tạo thư mục mới
            </Button>
            <Button
              type="primary"
              icon={<UploadOutlined />}
              onClick={() => setUploadModalVisible(true)}
            >
              Tải lên tài liệu
            </Button>
          </Space>
        </Space>
      </div>
      
      <Table
        columns={columns}
        dataSource={documents}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        style={{ marginTop: 16 }}
        locale={{
          emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="Không có tài liệu nào"
            />
          )
        }}
      />
      
      {/* Document Viewer Drawer */}
      <Drawer
        title={selectedDocument?.name}
        placement="right"
        width={800}
        onClose={() => setViewerOpen(false)}
        open={viewerOpen}
      >
        {selectedDocument && !selectedDocument.isFolder && (
          <div className="document-viewer">
            {selectedDocument.type === 'pdf' && (
              <iframe
                src={selectedDocument.url || 'https://www.africau.edu/images/default/sample.pdf'}
                width="100%"
                height="800px"
                title={selectedDocument.name}
                style={{ border: 'none' }}
              />
            )}
            {(selectedDocument.type === 'jpg' || selectedDocument.type === 'png') && (
              <img
                src={selectedDocument.url || 'https://picsum.photos/800/600'}
                alt={selectedDocument.name}
                style={{ maxWidth: '100%' }}
              />
            )}
            {(selectedDocument.type !== 'pdf' && selectedDocument.type !== 'jpg' && selectedDocument.type !== 'png') && (
              <div className="document-no-preview">
                <FileTextOutlined style={{ fontSize: 64, color: '#bfbfbf', marginBottom: 16 }} />
                <Text>Không thể hiển thị xem trước cho tài liệu này</Text>
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  style={{ marginTop: 16 }}
                >
                  Tải xuống để xem
                </Button>
              </div>
            )}
          </div>
        )}
      </Drawer>
      
      {/* Upload Modal */}
      <Modal
        title="Tải lên tài liệu"
        open={uploadModalVisible}
        onCancel={() => setUploadModalVisible(false)}
        footer={null}
        width={800}
      >
        <Dragger {...uploadProps}>
          <p className="ant-upload-drag-icon">
            <UploadOutlined style={{ fontSize: 48, color: '#1890ff' }} />
          </p>
          <p className="ant-upload-text">Nhấp hoặc kéo tệp vào khu vực này để tải lên</p>
          <p className="ant-upload-hint">
            Hỗ trợ tải lên một hoặc nhiều tập tin cùng lúc
          </p>
        </Dragger>
      </Modal>
      
      {/* Create Folder Modal */}
      <Modal
        title="Tạo thư mục mới"
        open={createFolderVisible}
        onOk={handleCreateFolder}
        onCancel={() => setCreateFolderVisible(false)}
      >
        <Form layout="vertical">
          <Form.Item
            label="Tên thư mục"
            required
            rules={[{ required: true, message: 'Vui lòng nhập tên thư mục' }]}
          >
            <Input
              placeholder="Nhập tên thư mục"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              prefix={<FolderOutlined style={{ color: '#faad14' }} />}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default DocumentsPage;