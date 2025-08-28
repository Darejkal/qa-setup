import React from "react";
import { Tree } from "primereact/tree";
import 'primereact/resources/themes/saga-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import './style.scss';

class CustomTree extends React.Component {
  handleNodeMouseOver = (event, node) => {
    if (this.props.onNodeHover) {
      this.props.onNodeHover(event, node);
    }
  };

  defaultNodeTemplate = (node, options) => {
    return <span>{node.label}</span>;
  };

  render() {
    const {
      onNodeHover,
      nodeTemplate = this.defaultNodeTemplate,
      ...rest
    } = this.props;

    return (
      <Tree
        {...rest}
        nodeTemplate={(node, options) => {
          const nodeElement = nodeTemplate(node, options);
          return React.cloneElement(nodeElement, {
            onMouseOver: (event) => this.handleNodeMouseOver(event, node),
          });
        }}
      />
    );
  }
}

export default CustomTree;
