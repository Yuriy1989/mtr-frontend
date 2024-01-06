import { useState, useEffect } from 'react';
import { Form, Button } from 'antd';

const SubmitButton = ({ form }) => {
    const [submittable, setSubmittable] = useState(false);
  
    // Watch all values
    const values = Form.useWatch([], form);
    
    const handleClick = (values) => {
      // console.log(values);
    }

    useEffect(() => {
      form
        .validateFields({
          validateOnly: true,
        })
        .then(
          () => {
            setSubmittable(true);
          },
          () => {
            setSubmittable(false);
          },
        );
    }, [values]);
    
    return (
      <Button type="primary" htmlType="submit" onClick={handleClick} disabled={!submittable}>
        Добавить
      </Button>
    );
  };
  
export default SubmitButton;  