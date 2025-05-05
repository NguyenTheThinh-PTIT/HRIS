import { CloseCircleOutlined } from "@ant-design/icons";
import { Button } from "antd";

export default function NotCompleteButton() {
    return (
        <Button
            color="red"
            type="default"
            size="middle"
            icon={<CloseCircleOutlined />}
            variant="solid"
        >
            Không hoàn thành
        </Button>
    );
}