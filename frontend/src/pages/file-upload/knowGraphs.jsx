import * as React from 'react'
import { Card, Button } from 'react-bootstrap'
import Select from 'react-select';
export default function KnowGraph() {

    const knowGraphs = [
        {id: 1, text: 'KnowGraph 1'},
        {id: 2, text: 'KnowGraph 2'},
        {id: 3, text: 'KnowGraph 3'},
        {id: 4, text: 'KnowGraph 4'},
        {id: 5, text: 'KnowGraph 5'},
        {id: 6, text: 'KnowGraph 6'},
        {id: 7, text: 'KnowGraph 7'},
    ]
    const [selectedGraphs, setSelectedGraphs] = React.useState([]);
    const handleChooseGraph = (graphId) => {
        const newSelectedGraphs = [...selectedGraphs]; 
        if (selectedGraphs.includes(graphId)) {
            const index = newSelectedGraphs.indexOf(graphId);
            newSelectedGraphs.splice(index, 1);
        } else {
            newSelectedGraphs.push(graphId);
        }
        setSelectedGraphs(newSelectedGraphs);
    };
    return (
        <Card className="custom-card" style={{boxShadow: 'none'}}>
            <Card.Body className='d-flex flex-wrap' style={{gap: '10px'}}>
                {knowGraphs.map((graph)=>(
                    <Button 
                        key={graph.id}
                        type="button" 
                        variant={selectedGraphs.includes(graph.id) ? 'primary' : 'outline-primary'}
                        className="btn rounded-pill btn-wave"
                        onClick={() => handleChooseGraph(graph.id)}
                    >
                        {graph.text}
                    </Button>
                ))}
            </Card.Body>
        </Card>
    )
}