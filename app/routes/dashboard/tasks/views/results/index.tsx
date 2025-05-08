import React, { use, useEffect } from 'react';
import { Space, Table, Tag } from 'antd';
import type { TableProps } from 'antd';
import { set } from 'react-hook-form';
import { apiService } from '~/utils/api';
import dayjs from 'dayjs';
import { NavLink, useNavigate } from 'react-router-dom';


interface DataType {
    taskId: string;
    taskName: string;
    taskContent: string;
    taskAssigner: string;
    taskAssignee: string;
    fromTime: string;
    toTime: string;
    confirmTime: string;
    createdAt: string;
    status: string;
}

const columns: TableProps<DataType>['columns'] = [
    {
        title: 'Mã công việc',
        dataIndex: 'taskId',
        key: 'taskId',
        render: (text) => <NavLink to={''+text}>{text}</NavLink>,
    },
    {
        title: 'Công việc',
        dataIndex: 'taskName',
        key: 'taskName',
    },
    {
        title: 'Nội dung công việc',
        dataIndex: 'taskContent',
        key: 'taskContent',
    },
    {
        title: 'Người giao việc',
        dataIndex: 'taskAssigner',
        key: 'taskAssigner',
    },
    {
        title: 'Người nhận việc',
        dataIndex: 'taskAssignee',
        key: 'taskAssignee',
    },
    {
        title: 'Thời gian xác nhận',
        key: 'confirmTime',
        dataIndex: 'confirmTime',
        render: (confirmTime) => (
            <>{confirmTime ? dayjs(confirmTime).format('DD/MM/YYYY HH:mm:ss') : ''}</>
        ),
    },
    {
        title: 'Thời gian',
        key: 'createdAt',
        dataIndex: 'createdAt',
        render: (_, { fromTime, toTime }) => (
            <>
                {fromTime ? dayjs(fromTime).format('DD/MM/YYYY HH:mm:ss') : ''} - {toTime ? dayjs(toTime).format('DD/MM/YYYY HH:mm:ss') : ''}
            </>
        ),
    },
    {
        title: 'Trạng thái',
        key: 'status',
        render: (_: any, { status }: { status: string }) => {
            if (status === 'pending') {
                return <Tag color="orange">Chờ xác nhận</Tag>;
            } else if (status === 'accepted') {
                return <Tag color="blue">Đang thực hiện</Tag>;
            } else if (status === 'rejected') {
                return <Tag color="red">Đã từ chối</Tag>;
            } else if (status === 'completed') {
                return <Tag color="green">Hoàn thành</Tag>;
            } else if (status === 'not_completed') {
                return <Tag color="red">Không hoàn thành</Tag>;
            } else {
                return <Tag color="blue">Chưa xác định</Tag>;
            }
        },
    },
];


export default function Results({ filterData }: { filterData: any }) {

    const [dataQuery, setDataQuery] = React.useState<DataType[]>([]);
    const [firstData, setFirstData] = React.useState<DataType[]>([]);
    const navigate = useNavigate();
    
    useEffect(() => {
        const fetchData = async () => {
            const responese = await apiService.post("/task/filter", filterData)
            console.log(responese)
            setFirstData(responese.map((item: any) => ({
                taskId: item.id,
                taskName: item.taskName,
                taskContent: item.description,
                taskAssigner: item.assignedBy,
                taskAssignee: item.assignedTo,
                confirmTime: item.confirmTime,
                fromTime: item.startDate,
                toTime: item.endDate,
                createdAt: item.createdAt,
                status: item.status,
            })))
        }

        fetchData()
    }, [filterData])

    useEffect(() => {
        const fetchData = async () => {
            const responese = await apiService.get('/task/current_user');
            setFirstData(responese.map((item: any) => ({
                taskId: item.id,
                taskName: item.taskName,
                taskContent: item.description,
                taskAssigner: item.assignedBy,
                taskAssignee: item.assignedTo,
                confirmTime: item.confirmTime,
                fromTime: item.startDate,
                toTime: item.endDate,
                createdAt: item.createdAt,
                status: item.status,
            })));
        }
        fetchData();
    }, []);

    // useEffect(() => {
    //     console.log('Data từ Filter:', filterData);
    //     setDataQuery(data);
    // }, [filterData]);

    return (
        <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)', marginTop: '16px' }}>
            <Table<DataType> 
                columns={columns} 
                dataSource={firstData} 
                onRow={(record) => {
                    return {
                        onClick: () => {
                            navigate(`/dashboard/tasks/${record.taskId}`);
                        },
                    };
                }}
                rowClassName="clickable-row"
            />
        </div>
    );
}