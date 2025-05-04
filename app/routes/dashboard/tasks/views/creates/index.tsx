import { useNavigate } from 'react-router-dom';
import React from 'react';
import type { DatePickerProps, InputNumberProps, UploadProps } from 'antd';
import { Button, Space, DatePicker, Select, Col, Row, Input, InputNumber, Upload, message } from 'antd';
import { BackwardOutlined, SaveOutlined, UploadOutlined } from '@ant-design/icons';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dayjs } from 'dayjs';

const { RangePicker } = DatePicker;
import TextArea from 'antd/es/input/TextArea';

// Define Zod schema
const filterSchema = z.object({
    taskName: z.string().min(1, { message: 'Tên công việc không được để trống' }),
    description: z.string().min(1, { message: 'Nội dung công việc không được để trống' }),
    startDate: z.custom<Dayjs>(),
    endDate: z.custom<Dayjs>(),
    confirmTime: z.number().min(1, { message: 'Thời gian xác nhận không được để trống' }),
    teamId: z.string().min(1, { message: 'Nhóm thực hiện không được để trống' }),
    assignedToUserId: z.string().min(1, { message: 'Người thực hiện không được để trống' }),
    file: z.any().optional(),
});


type FilterFormValues = z.infer<typeof filterSchema>;


export default function Create() {
    const navigate = useNavigate();

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<FilterFormValues>({
        resolver: zodResolver(filterSchema),
        defaultValues: {
            taskName: '',
            description: '',
            startDate: undefined,
            endDate: undefined,
            confirmTime: undefined,
            teamId: '',
            assignedToUserId: '',
            file: undefined,
        },
    });

    const onSubmit = async (data: FilterFormValues) => {
        const formData = new FormData();

        if (data.file && data.file.originFileObj) {
            formData.append('file', data.file.originFileObj);
        }

        const metadata = {
            taskName: data.taskName,
            description: data.description,
            startDate: data.startDate.toISOString(),   // ✅ Fix ở đây
            endDate: data.endDate.toISOString(),       // ✅ Fix ở đây
            confirmTime: data.confirmTime,
            teamId: data.teamId,
            assignedToUserId: data.assignedToUserId,
        };
        formData.append('metadata', JSON.stringify(metadata));
        console.log("metadata", metadata);

        try {
            const res = await fetch('http://localhost:8080/task/create', {
                method: 'POST',
                body: formData,
            });

            if (res.ok) {
                message.success('Tạo công việc thành công');
            } else {
                message.error('Tạo công việc thất bại');
            }
        } catch (err) {
            message.error('Lỗi khi gửi yêu cầu');
            console.error(err);
        }
    };



    return (
        <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' }}>
            <div style={{ marginBottom: '20px' }}>
                <Button
                    type="default"
                    size="large"
                    icon={<BackwardOutlined />}
                    onClick={() => navigate('/dashboard/tasks')}
                >
                    Quay lại
                </Button>
            </div>
            <h1 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>
                Thêm mới công việc
            </h1>
            <form
                onSubmit={handleSubmit(onSubmit)}
                style={{
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '20px',
                }}
            >
                <Row gutter={16}>
                    <Col span={12}>
                        <Controller
                            name="taskName"
                            control={control}
                            render={({ field }) => (
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px' }}>
                                        Công việc <span style={{ color: 'red' }}>*</span>
                                    </label>
                                    <Input {...field} placeholder="Nhập tên công việc" />
                                    {errors.taskName && <span style={{ color: 'red' }}>{errors.taskName.message}</span>}
                                </div>
                            )}
                        />
                    </Col>
                    <Col span={12}>
                        <Controller
                            name="confirmTime"
                            control={control}
                            render={({ field }) => (
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px' }}>Thời gian xác nhận (giờ) <span style={{ color: 'red' }}>*</span></label>
                                    <InputNumber
                                        {...field}
                                        min={1}
                                        max={10}
                                        placeholder="Nhập thời gian"
                                        style={{ width: '100%' }}
                                    />
                                    {errors.confirmTime && <span style={{ color: 'red' }}>{errors.confirmTime.message}</span>}
                                </div>
                            )}
                        />
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={24}>
                        <Controller
                            name="description"
                            control={control}
                            render={({ field }) => (
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px' }}>Nội dung công việc <span style={{ color: 'red' }}>*</span></label>
                                    <TextArea {...field} rows={4} placeholder="Nhập nội dung công việc" />
                                    {errors.description && <span style={{ color: 'red' }}>{errors.description.message}</span>}
                                </div>
                            )}
                        />
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={12}>
                        <Controller
                            name="startDate"
                            control={control}
                            render={({ field }) => (
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px' }}>Ngày bắt đầu <span style={{ color: 'red' }}>*</span></label>
                                    <DatePicker
                                        {...field}
                                        // onChange={(date) => field.onChange(date?.toISOString())}
                                        style={{ width: '100%' }}
                                    />

                                    {errors.startDate && <span style={{ color: 'red' }}>{errors.startDate.message}</span>}
                                </div>
                            )}
                        />
                    </Col>
                    <Col span={12}>
                        <Controller
                            name="endDate"
                            control={control}
                            render={({ field }) => (
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px' }}>Ngày kết thúc <span style={{ color: 'red' }}>*</span></label>
                                    <DatePicker
                                        {...field}
                                        // onChange={(date) => field.onChange(date?.toISOString())}
                                        style={{ width: '100%' }}
                                    />
                                    {errors.endDate && <span style={{ color: 'red' }}>{errors.endDate.message}</span>}
                                </div>
                            )}
                        />
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={12}>
                        <Controller
                            name="teamId"
                            control={control}
                            render={({ field }) => (
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px' }}>Nhóm thực hiện <span style={{ color: 'red' }}>*</span></label>
                                    <Select
                                        {...field}
                                        placeholder="Chọn nhóm"
                                        options={[
                                            { value: '1', label: 'Nhóm 1' },
                                            { value: '2', label: 'Nhóm 2' },
                                            { value: '3', label: 'Nhóm 3' },
                                        ]}
                                        style={{ width: '100%' }}
                                    />
                                    {errors.teamId && <span style={{ color: 'red' }}>{errors.teamId.message}</span>}
                                </div>
                            )}
                        />
                    </Col>
                    <Col span={12}>
                        <Controller
                            name="assignedToUserId"
                            control={control}
                            render={({ field }) => (
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px' }}>Người thực hiện <span style={{ color: 'red' }}>*</span></label>
                                    <Select
                                        {...field}
                                        placeholder="Chọn người"
                                        options={[
                                            { value: '1', label: 'Người 1' },
                                            { value: '2', label: 'Người 2' },
                                            { value: '3', label: 'Người 3' },
                                        ]}
                                        style={{ width: '100%' }}
                                    />
                                    {errors.assignedToUserId && <span style={{ color: 'red' }}>{errors.assignedToUserId.message}</span>}
                                </div>
                            )}
                        />
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={24}>
                        <Controller
                            name="file"
                            control={control}
                            render={({ field }) => (
                                <>
                                    <label style={{ display: 'block', marginBottom: '8px' }}>Tài liệu đính kèm</label>
                                    <Upload
                                        beforeUpload={(file) => {
                                            field.onChange(file);
                                            return false; // Không upload ngay
                                        }}
                                        maxCount={1}
                                        accept=".pdf,.doc,.docx"
                                    >
                                        <Button icon={<UploadOutlined />}>Tải lên</Button>
                                    </Upload>
                                </>
                            )}
                        />
                        {errors.file && <span style={{ color: 'red' }}>{String(errors.file.message)}</span>}
                    </Col>
                </Row>
                <Row>
                    <Col span={24}>
                        <Space style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                            <Button
                                icon={<SaveOutlined />}
                                type="primary"
                                size="large"
                                htmlType="submit"
                            >
                                Lưu
                            </Button>
                            <Button
                                type="default"
                                size="large"
                                onClick={() => reset()}
                            >
                                Đặt lại
                            </Button>
                        </Space>
                    </Col>
                </Row>
            </form>
        </div>
    );
}
