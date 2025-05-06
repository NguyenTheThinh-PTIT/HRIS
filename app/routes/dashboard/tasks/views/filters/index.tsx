import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Col,
  DatePicker,
  Input,
  Row,
  Select,
  Space,
} from 'antd';
import dayjs from 'dayjs';
import { apiService } from '~/utils/api';

const { RangePicker } = DatePicker;

// Define Zod schema
const filterSchema = z.object({
  taskId: z.string().optional(),
  userType: z.string().optional(),
  userId: z.number().optional(),
  createdAt: z
    .array(z.any()) // nhận bất kỳ kiểu nào
    .optional()
    .refine((dates) => {
      if (!dates || dates.length !== 2) return true;
      const [start, end] = dates;
      if (!start || !end) return true;
      return dayjs(start).isBefore(dayjs(end)) || dayjs(start).isSame(dayjs(end));
    }, {
      message: 'Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc',
      path: ['createdAt'],
    }),
  taskName: z.string().optional(),
  status: z.string().optional(),
});



type FilterFormValues = z.infer<typeof filterSchema>;
type FilterProps = {
  onSubmitFilter: (data: any) => void;
};

export default function Filter({ onSubmitFilter }: FilterProps) {
  const [userData, setUserData] = React.useState<any[]>([]);

  //call all user
  useEffect(() => {
    const fetchData = async () => {
      const response = await apiService.get("/user/display/all");
      setUserData(response);
      console.log(response)
    };
    fetchData();
  }, []);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FilterFormValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      taskId: '',
      userType: '',
      userId: undefined,
      createdAt: undefined,
      taskName: '',
      status: '',
    },
  });

  const onSubmit = (data: FilterFormValues) => {
    const formattedData = {
    ...data,
    createdAt: data.createdAt
      ? [
          dayjs(data.createdAt[0]).format('YYYY-MM-DD'),
          dayjs(data.createdAt[1]).format('YYYY-MM-DD')
        ]
      : undefined,
  };
    const endData = {
      id: formattedData.taskId ? formattedData.taskId : null,
      power: formattedData.userType ? formattedData.userType : null,
      userId: formattedData.userId ? formattedData.userId : null,
      startTime: formattedData.createdAt ? formattedData.createdAt[0] : null,
      endTime: formattedData.createdAt ? formattedData.createdAt[1] : null,
      taskName: formattedData.taskName ? formattedData.taskName : null,
      status: formattedData.status ? formattedData.status : null
    }
    console.log(endData)
    onSubmitFilter(endData);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      style={{
        width: '100%',
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px', // Giãn cách giữa các dòng
      }}
    >
      {/* Row 1 */}
      <Row gutter={16}>
        <Col span={10}>
          <Controller
            name="taskId"
            control={control}
            render={({ field }) => (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px' }}>Mã công việc</label>
                <Input {...field} placeholder="Nhập mã công việc" />
                {errors.taskId && <span style={{ color: 'red' }}>{errors.taskId.message}</span>}
              </div>
            )}
          />
        </Col>

        <Col span={14}>
          <Row gutter={8}>
            <Col span={12}>
              <Controller
                name="userType"
                control={control}
                render={({ field }) => (
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px' }}>Tìm kiếm trong</label>
                    <Select
                      {...field}
                      showSearch
                      placeholder="Người nhận việc/giao việc"
                      options={[
                        { value: 'assignor', label: 'Người giao việc' },
                        { value: 'assignee', label: 'Người nhận việc' },
                      ]}
                      style={{ width: '100%' }}
                    />
                    {errors.userType && <span style={{ color: 'red' }}>{errors.userType.message}</span>}
                  </div>
                )}
              />
            </Col>

            <Col span={12}>
              <Controller
                name="userId"
                control={control}
                render={({ field }) => (
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px' }}>Với giá trị</label>
                    <Select
                      {...field}
                      showSearch
                      placeholder="Chọn giá trị"
                      options={
                        (userData ?? []).map((member) => ({
                          value: member.id,
                          label: member.fullName ,
                      }))
                      }
                      style={{ width: '100%' }}
                    />
                    {errors.userId && <span style={{ color: 'red' }}>{errors.userId.message}</span>}
                  </div>
                )}
              />
            </Col>
          </Row>
        </Col>
      </Row>

      {/* Row 2 */}
      <Row gutter={16}>
        <Col span={10}>
          <Controller
            name="createdAt"
            control={control}
            render={({ field }) => (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px' }}>Thời gian</label>
                <RangePicker
                  {...field}
                  format="DD/MM/YYYY"
                  style={{ width: '100%' }}
                  value={field.value ? [dayjs(field.value[0]), dayjs(field.value[1])] : undefined}
                  onChange={(dates) => field.onChange(dates ? [dates[0]?.toDate(), dates[1]?.toDate()] : undefined)}
                />
                {errors.createdAt && <span style={{ color: 'red' }}>{errors.createdAt.message}</span>}
              </div>
            )}
          />
        </Col>

        <Col span={14}>
          <Row gutter={8}>
            <Col span={12}>
              <Controller
                name="taskName"
                control={control}
                render={({ field }) => (
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px' }}>Công việc</label>
                    <Input {...field} placeholder="Nhập tên công việc" />
                    {errors.taskName && <span style={{ color: 'red' }}>{errors.taskName.message}</span>}
                  </div>
                )}
              />
            </Col>

            <Col span={12}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px' }}>Trạng thái</label>
                    <Select
                      {...field}
                      showSearch
                      placeholder="Chọn trạng thái"
                      options={[
                        { value: 'pending', label: 'Chờ xác nhận' },
                        { value: 'accepted', label: 'Đang thực hiện' },
                        { value: 'rejected', label: 'Đã từ chối' },
                        { value: 'completed', label: 'Hoàn thành' },
                        { value: 'not_completed', label: 'Không hoàn thành' },
                      ]}
                      style={{ width: '100%' }}
                    />
                    {errors.status && <span style={{ color: 'red' }}>{errors.status.message}</span>}
                  </div>
                )}
              />
            </Col>
          </Row>
        </Col>
      </Row>

      {/* Buttons */}
      <Row>
        <Col span={24}>
          <Space style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
            <Button type="primary" htmlType="submit">
              Tìm kiếm
            </Button>
            <Button
              type="default"
              htmlType="button"
              onClick={() => reset()}
            >
              Đặt lại
            </Button>
          </Space>
        </Col>
      </Row>
    </form>
  );
}
