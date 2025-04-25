// components/TeamModalForm.tsx
import React, { useEffect, useState } from 'react';
import { Modal, Input, Typography, Flex } from 'antd';

export interface ModalData {
    key?: string;
    name?: string;
    description?: string;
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
    });

    useEffect(() => {
        if (initialData && typeof initialData === 'object') {
            setFormData({
                key: initialData.key ?? '',
                name: initialData.name ?? '',
                description: initialData.description ?? '',
            });
        }
    }, [initialData]);
    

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
            </Flex>
        </Modal>
    );
};

export default TeamModalForm;
