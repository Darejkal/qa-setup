import React from "react";
import { Pagination } from "react-bootstrap";

const PaginationComponent = ({ pageSize, optionSize, totalItems }) => {
  const totalPages = Math.ceil(totalItems / pageSize);

  const renderPaginationItems = () => {
    const items = [];

    // Render "Prev" button
    items.push(
      <Pagination.Item disabled href="#" key="prev">
        Prev
      </Pagination.Item>
    );

    // Render page numbers
    for (let i = 1; i <= totalPages; i++) {
      items.push(
        <Pagination.Item
          as="li"
          active={i === 1}
          href="#"
          key={i}
          size={optionSize}
        >
          {i}
        </Pagination.Item>
      );
    }

    // Render ellipsis if there are more pages
    if (totalPages > 5) {
      items.push(
        <Pagination.Item as="li" key="ellipsis">
          <i className="bi bi-three-dots"></i>
        </Pagination.Item>
      );
    }

    // Render "Next" button
    items.push(
      <Pagination.Item as="li" className="pagination-next" href="#" key="next">
        Next
      </Pagination.Item>
    );

    return items;
  };

  return (
    <nav aria-label="Page navigation" className="pagination-style-2">
      <Pagination className="mb-0 flex-wrap">
        {renderPaginationItems()}
      </Pagination>
    </nav>
  );
};

export default PaginationComponent;
