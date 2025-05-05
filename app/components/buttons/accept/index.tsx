import { CheckCircleOutlined } from "@ant-design/icons";
import { Button } from "antd";

export default function AcceptButton() {
    return (
        <Button
            color="cyan"
            type="default"
            size="middle"
            icon={<CheckCircleOutlined />}
            variant="solid"
        >
            Chấp nhận
        </Button>
    );
}