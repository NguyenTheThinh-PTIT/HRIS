import React, { use, useEffect } from 'react';
import { Space, Table, Tag } from 'antd';
import type { TableProps } from 'antd';
import { set } from 'react-hook-form';
import { apiService } from '~/utils/api';
import dayjs from 'dayjs';
import { NavLink } from 'react-router-dom';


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

// const data: DataType[] = [
//     {
//         taskId: '1',
//         taskName: 'Công việc 1',
//         taskContent: 'Nội dung công việc 1',
//         taskAssigner: 'Người giao việc 1',
//         taskAssignee: 'Người nhận việc 1',
//         fromTime: '01/01/2023',
//         toTime: '02/01/2023',
//         createdAt: '01/01/2023',
//         status: 'hoàn thành',
//     },
//     {
//         taskId: '2',
//         taskName: 'Công việc 2',
//         taskContent: 'Nội dung công việc 2',
//         taskAssigner: 'Người giao việc 2',
//         taskAssignee: 'Người nhận việc 2',
//         fromTime: '03/01/2023',
//         toTime: '04/01/2023',
//         createdAt: '03/01/2023',
//         status: 'chờ xử lý',
//     },
//     {
//         taskId: '3',
//         taskName: 'Công việc 3',
//         taskContent: 'Nội dung công việc 3',
//         taskAssigner: 'Người giao việc 3',
//         taskAssignee: 'Người nhận việc 3',
//         fromTime: '05/01/2023',
//         toTime: '06/01/2023',
//         createdAt: '05/01/2023',
//         status: 'chờ kiểm tra',
//     },
//     {
//         taskId: '4',
//         taskName: 'Công việc 4',
//         taskContent: 'Nội dung công việc 4',
//         taskAssigner: 'Người giao việc 4',
//         taskAssignee: 'Người nhận việc 4',
//         fromTime: '07/01/2023',
//         toTime: '08/01/2023',
//         createdAt: '07/01/2023',
//         status: 'hủy bởi người giao',
//     },
//     {
//         taskId: '5',
//         taskName: 'Công việc 5',
//         taskContent: 'Nội dung công việc 5',
//         taskAssigner: 'Người giao việc 5',
//         taskAssignee: 'Người nhận việc 5',
//         fromTime: '09/01/2023',
//         toTime: '10/01/2023',
//         createdAt: '09/01/2023',
//         status: 'người nhận từ chối',
//     },
//     {
//         taskId: '6',
//         taskName: 'Công việc 6',
//         taskContent: 'Nội dung công việc 6',
//         taskAssigner: 'Người giao việc 6',
//         taskAssignee: 'Người nhận việc 6',
//         fromTime: '11/01/2023',
//         toTime: '12/01/2023',
//         createdAt: '11/01/2023',
//         status: 'hoàn thành',
//     },
//     {
//         taskId: '7',
//         taskName: 'Công việc 7',
//         taskContent: 'Nội dung công việc 7',
//         taskAssigner: 'Người giao việc 7',
//         taskAssignee: 'Người nhận việc 7',
//         fromTime: '13/01/2023',
//         toTime: '14/01/2023',
//         createdAt: '13/01/2023',
//         status: 'chờ xử lý',
//     },
//     {
//         taskId: '8',
//         taskName: 'Công việc 8',
//         taskContent: 'Nội dung công việc 8',
//         taskAssigner: 'Người giao việc 8',
//         taskAssignee: 'Người nhận việc 8',
//         fromTime: '15/01/2023',
//         toTime: '16/01/2023',
//         createdAt: '15/01/2023',
//         status: 'chờ kiểm tra',
//     },

// ];

export default function Results({ filterData }: { filterData: any }) {

    const [dataQuery, setDataQuery] = React.useState<DataType[]>([]);
    const [firstData, setFirstData] = React.useState<DataType[]>([]);
    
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
            <Table<DataType> columns={columns} dataSource={firstData} />
        </div>
    );
}