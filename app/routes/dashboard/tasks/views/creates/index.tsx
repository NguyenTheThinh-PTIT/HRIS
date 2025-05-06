import { useNavigate } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import type { DatePickerProps, InputNumberProps, UploadProps } from 'antd';
import { Button, Space, DatePicker, Select, Col, Row, Input, InputNumber, Upload, message } from 'antd';
import { BackwardOutlined, SaveOutlined, UploadOutlined } from '@ant-design/icons';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dayjs } from 'dayjs';

const { RangePicker } = DatePicker;
import TextArea from 'antd/es/input/TextArea';
import { fetchMembersByTeamId, fetchTeamMembers, fetchTeams } from '~/services/teamService';
import { createTask } from '~/services/taskService';
import { getAuthToken } from '~/utils/auth';
import { apiService } from '~/utils/api';

// Define Zod schema
const createSchema = z.object({
    taskName: z.string().min(1, { message: 'Tên công việc không được để trống' }),
    description: z.string().min(1, { message: 'Nội dung công việc không được để trống' }),
    startDate: z
        .custom<Dayjs>((val) => val && val.isValid?.(), {
            message: 'Ngày bắt đầu không hợp lệ',
        }),
    endDate: z
        .custom<Dayjs>((val) => val && val.isValid?.(), {
            message: 'Ngày kết thúc không hợp lệ',
        }),
    confirmTime: z
        .number({
            required_error: 'Thời gian xác nhận không được để trống',
            invalid_type_error: 'Phải là số',
        })
        .min(1, { message: 'Thời gian xác nhận tối thiểu là 1' }),
    teamId: z.number().min(1, { message: 'Nhóm thực hiện không được để trống' }),
    assignedToUserId: z.number().min(1, { message: 'Người thực hiện không được để trống' }),
    file: z.any().optional(),
});

export type CreateFormValues = z.infer<typeof createSchema>;

export default function Create() {
    const navigate = useNavigate();
    const [teamData, setTeamData] = useState<{ id: string; name: string }[]>([]);
    const [teamId, setTeamId] = useState<string>('');
    const [memberOfTeam, setMemberOfTeam] = useState<any[]>([]);
    const [uploadFileList, setUploadFileList] = useState<UploadProps['fileList']>([]);


    useEffect(() => {
        const fetchTeamData = async () => {
            const response = await fetchTeams();
            if (response) {
                setTeamData(response);
            } else {
                setError('teamId', {
                    message: 'Lỗi khi tải danh sách nhóm',
                });
            }
        };

        fetchTeamData();
    }, []);

    useEffect(() => {
        const fetchUsersByTeamId = async () => {
            const response = await fetchMembersByTeamId(teamId);
            if (response) {
                console.log('response', response);
                setMemberOfTeam(response);
            }
            else {
                setError('assignedToUserId', {
                    message: 'Lỗi khi tải danh sách người dùng',
                });
            }
        }
        fetchUsersByTeamId();
    }, [teamId]);


    const {
        control,
        handleSubmit,
        reset,
        setError,
        formState: { errors },
    } = useForm<CreateFormValues>({
        resolver: zodResolver(createSchema),
        defaultValues: {
            taskName: '',
            description: '',
            startDate: undefined,
            endDate: undefined,
            confirmTime: 1,
            teamId: undefined,
            assignedToUserId: undefined,
            file: undefined,
        },
    });

    const onSubmit = async (data: CreateFormValues) => {
        const formData = new FormData();

        if (data.file) {
            formData.append('file', data.file);
        }
        const formatLocalDateTime = (date: Dayjs) =>
            date.format("YYYY-MM-DD[T]00:00:00"); // định dạng LocalDateTime theo yêu cầu

        const metadata = {
            taskName: data.taskName,
            description: data.description,
            startDate: formatLocalDateTime(data.startDate),
            endDate: formatLocalDateTime(data.endDate),
            confirmTime: data.confirmTime,
            teamId: data.teamId,
            assignedToUserId: data.assignedToUserId,
        };
        const metadataBlob = new Blob(
            [JSON.stringify(metadata)],
            { type: 'application/json' } // browser sẽ set Content-Type đúng
        );
        formData.append('metadata', metadataBlob);

        fetch('http://localhost:8080/task/create', {
            method: 'POST',
            headers: {
                "Authorization": `Bearer ${getAuthToken()}`,
            },
            body: formData,
        }).then((response) => {
            if (response.ok) {
                message.success('Tạo công việc thành công!');
                reset(); // Reset form after successful submission
                navigate('/dashboard/tasks'); // Navigate to tasks page after successful submission
            } else {
                message.error('Tạo công việc thất bại!');
            }
        }).catch((error) => { 
            console.error('Error creating task:', error);
            message.error('Tạo công việc thất bại!');
            setError('root', {
                message: 'Lỗi khi tạo công việc',});
        });
        // if (response) {
        //     message.success('Tạo công việc thành công!');
        //     reset(); // Reset form after successful submission
        //     // navigate('/dashboard/tasks'); // Navigate to tasks page after successful submission
        // }
        // else {
        //     message.error('Tạo công việc thất bại!');
        // }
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
                                        defaultValue={1}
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
                                    <label style={{ display: 'block', marginBottom: '8px' }}>
                                        Nhóm thực hiện <span style={{ color: 'red' }}>*</span>
                                    </label>
                                    <Select
                                        {...field}
                                        placeholder="Chọn nhóm"
                                        options={(teamData ?? []).map((team) => ({
                                            value: team.id,
                                            label: team.name,
                                        }))}
                                        loading={!teamData.length}
                                        style={{ width: '100%' }}
                                        onChange={(value) => {
                                            field.onChange(value);
                                            setTeamId(value); // Cập nhật teamId khi chọn nhóm
                                        }}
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
                                        options={(memberOfTeam ?? []).map((member) => ({
                                            value: member.user.id,
                                            label: member.user.fullName + member.user.id,
                                        }))}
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
                                            // Không upload ngay
                                            field.onChange(file);
                                            setUploadFileList([{
                                                uid: '-1',
                                                name: file.name,
                                                status: 'done',
                                                originFileObj: file
                                            }]);
                                            return false;
                                        }}
                                        fileList={uploadFileList}
                                        onRemove={() => {
                                            field.onChange(undefined); // xóa khỏi form
                                            setUploadFileList([]);     // xóa khỏi giao diện
                                            return true;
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
