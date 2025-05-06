import React, { useState } from 'react';
import { Badge, Button, Dropdown, List, Spin } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import { selectNotifications, selectUnreadCount, markAllAsRead } from '~/store/notificationSlice';

const NotificationBell: React.FC = () => {
  const dispatch = useDispatch();
  const notifications = useSelector(selectNotifications);
  const unreadCount = useSelector(selectUnreadCount);
  const [dropdownVisible, setDropdownVisible] = useState(false);

  const handleDropdownVisibleChange = (visible: boolean) => {
    setDropdownVisible(visible);
    if (visible) {
      dispatch(markAllAsRead());
    }
  };

  const menuContent = (
    <div style={{ width: 300, maxHeight: 400, overflowY: 'auto', background: 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
      <Spin spinning={!notifications}>
        <List
          size="small"
          dataSource={notifications}
          locale={{ emptyText: 'Không có thông báo' }}
          renderItem={(item) => (
            <List.Item key={item.id} style={{ whiteSpace: 'normal' }}>
              <List.Item.Meta
                title={<strong>{item.title}</strong>}
                description={
                  <div>
                    {item.content}
                    <div style={{ fontSize: 12, color: '#999' }}>{new Date(item.createdAt).toLocaleString()}</div>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Spin>
    </div>
  );

  return (
    <Dropdown
      overlay={menuContent}
      trigger={['click']}
      placement="bottomRight"
      open={dropdownVisible}
      onOpenChange={handleDropdownVisibleChange}
    >
      <Badge count={unreadCount} size="small" overflowCount={99}>
        <Button 
          type="text"
          icon={<BellOutlined style={{ fontSize: 20, color: 'white' }} />}
        />
      </Badge>
    </Dropdown>
  );
};

export default NotificationBell;
