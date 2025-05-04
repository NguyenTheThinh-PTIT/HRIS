import React, { useState } from 'react';
import { PlusOutlined } from "@ant-design/icons";
import { Button, Col, DatePicker, Flex, Form, Input, Row, Select, Space } from "antd";
import { SearchOutlined } from '@ant-design/icons';
import Filter from "./views/filters";
import { Result } from 'postcss';
import Results from './views/results';
const { RangePicker } = DatePicker;
const { Option } = Select;
import { useNavigate } from 'react-router-dom';



export default function TasksManage() {

    const [filterData, setFilterData] = useState<any>(null);
    const navigate = useNavigate();

    const handleFilterSubmit = (data: any) => {
        console.log('Data từ Filter:', data);
        setFilterData(data);
    };

    return (
        <>
            <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '20px' }}>
                <div style={{ marginBottom: '16px' }}>
                    <Flex style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h1 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>Quản lý công việc</h1>
                        <Button 
                            type="primary" 
                            icon={<PlusOutlined />} 
                            style={{ marginRight: '8px' }} 
                            onClick={() =>navigate('/dashboard/tasks/create')}
                        >
                            Thêm mới
                        </Button>
                    </Flex>
                </div>

                <Filter onSubmitFilter={handleFilterSubmit} />

                <Results filterData={filterData}/>

            </div>
        </>
    )

}