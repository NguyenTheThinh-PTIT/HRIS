// components/TeamModalForm.tsx
import React, { useEffect, useState } from 'react';
import { Modal, Input, Typography, Flex, Button, Space, Switch } from 'antd';

export interface ModalData {
    key?: string;
    name?: string;
    description?: string;
    status?: string
}

interface TeamModalFormProps {
    open: boolean;
    loading: boolean;
    onCancel: () => void;
    onOk: (data: ModalData) => void;
    initialData?: ModalData;
    isEdit?: boolean;
}

const TeamModalForm: React.FC<TeamModalFormProps> = ({
    open,
    loading,
    onCancel,
    onOk,
    initialData = {},
    isEdit = false,
}) => {
    const [formData, setFormData] = useState<ModalData>({
        key: '',
        name: '',
        description: '',
        status: 'active',
    });

    useEffect(() => {
        if (initialData && typeof initialData === 'object') {
            setFormData({
                key: initialData.key ?? '',
                name: initialData.name ?? '',
                description: initialData.description ?? '',
                status: initialData.status ?? 'active',
            });
        }
    }, [open]);


    const handleChange = (field: keyof ModalData, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleOk = () => {
        onOk(formData);
    };

    return (
        <Modal
            title={isEdit ? 'Chỉnh sửa đội nhóm' : 'Thêm mới đội nhóm'}
            open={open}
            confirmLoading={loading}
            onOk={handleOk}
            onCancel={onCancel}
        >
            <Flex vertical gap={16}>
                {isEdit && (
                    <div>
                        <Typography.Title level={5}>Mã đội nhóm</Typography.Title>
                        <Input
                            value={formData.key}
                            onChange={(e) => handleChange('key', e.target.value)}
                            maxLength={10}
                            placeholder="Nhập mã đội nhóm"
                            disabled={isEdit}
                        />
                    </div>
                )}

                <div>
                    <Typography.Title level={5}>Tên đội nhóm</Typography.Title>
                    <Input
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        maxLength={15}
                        placeholder="Nhập tên đội nhóm"
                    />
                </div>

                <div>
                    <Typography.Title level={5}>Mô tả</Typography.Title>
                    <Input
                        value={formData.description}
                        onChange={(e) => handleChange('description', e.target.value)}
                        maxLength={30}
                        placeholder="Nhập mô tả"
                    />
                </div>

                {isEdit && (
                    <Space direction="vertical">
                        <Switch
                            checked={formData.status === "active"}
                            checkedChildren="Avtice"
                            unCheckedChildren="Inactive"
                            onChange={(checked) => handleChange('status', checked ? 'active' : 'inactive')}
                        />
                    </Space>
                )}
            </Flex>
        </Modal>
    );
};

export default TeamModalForm;
