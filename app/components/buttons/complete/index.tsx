import { CheckCircleOutlined } from "@ant-design/icons";
import { Button } from "antd";

export default function CompleteButton() {
    return (
        <Button
            color="green"
            type="default"
            size="middle"
            icon={<CheckCircleOutlined />}
            variant="solid"
        >
            Hoàn thành
        </Button>
    );
}