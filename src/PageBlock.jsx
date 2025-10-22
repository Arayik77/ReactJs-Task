import { useState } from "react";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import { ReactComponent as PlusIcon } from "./icons/plus.svg";
import { ReactComponent as ClosePage } from "./icons/closepage.svg";
import { ReactComponent as DeleteItem } from "./icons/deleteitem.svg";
import "./css/style.scss";

export default function PageBlock({ pageId, pages, addTodo, deleteTodo, addChild, deleteChild, hasParent = false }) {
  const page = pages[pageId];
  const [inputs, setInputs] = useState([]); 
  const [isFocused, setIsFocused] = useState(false);
  const todos = page.todos || [];
  const [children, setChildren] = useState([]);
  if (!page) return null;

  const handleAddTodo = (e) => {
    e.stopPropagation();
    if (inputs.length === 0 || inputs[inputs.length - 1].trim() !== "") {
      setInputs([...inputs, ""]);
    }
  };

  const handleChange = (index, value) => {
    const updated = [...inputs];
    updated[index] = value;
    setInputs(updated);
  };

  const handleBlur = (index) => {
    const value = inputs[index];
    if (value.trim()) {
      addTodo(pageId, value);
    }

    const updated = [...inputs];
    updated.splice(index, 1);
    setInputs(updated);
  };

  const handleDelete = (todoId, e) => {
    e.stopPropagation();
    deleteTodo(pageId, todoId);
  };

  const handleAddChild = (e) => {
    e.stopPropagation();
    addChild(pageId);
    const id = Date.now().toString();
    setChildren([...children, id]);
  };

  const handleDeletePage = (e) => {
    e.stopPropagation();
    deleteChild(pageId);
  };


  return (
    <div className="page-container">
      <div
        className={`todo-page ${isFocused ? "focus" : ""}`}
        tabIndex={0}
        onBlur={() => setIsFocused(false)}
        onFocus={() => setIsFocused(true)}
      >

        {/* Page Layers */}
        {todos.map((_, index) => (
          <div key={index} className="page-layer"
            style={{
              top: `${(index + 1) * 4}px`,
              zIndex: -index - 1,
            }}
          />
        ))}

        {/* Header */}
        <div className="page-header">
          <span>Page</span>
          {hasParent && (
            <ClosePage onClick={handleDeletePage} className="delete-page" />
          )}
        </div>
        
        {/* Todo List */}
        <Droppable droppableId={pageId}>
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="todo-list"
            >
              {page.todos.map((todo, index) => (
                <Draggable key={todo.id} draggableId={todo.id} index={index}>
                  {(prov, snapshot) => (
                    <div
                      ref={prov.innerRef}
                      {...prov.draggableProps}
                      {...prov.dragHandleProps}
                      className={`todo-item active ${snapshot.isDragging ? "dragging" : ""}`}
                      style={{ ...prov.draggableProps.style, marginBottom: 5 }}
                    >
                      <span>{todo.text}</span>
                      <DeleteItem onClick={(e) => handleDelete(todo.id, e)} className="delete-todo" />
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>

        {/* Add Todo Input */}
        <div className="add-section" onClick={(e) => e.stopPropagation()}>
          {inputs.map((value, index) => (
            <input
              key={index}
              type="text"
              value={value}
              onChange={(e) => handleChange(index, e.target.value)}
              onBlur={() => handleBlur(index)}
              autoFocus={index === inputs.length - 1}
              className="todo-input"
            />
          ))}
          <button className="add-btn" onClick={handleAddTodo}>+</button>
        </div>

        {/* Add Child */}
        <PlusIcon 
          tabIndex={-1} 
          onMouseDown={(e) => e.preventDefault()} 
          onClick={handleAddChild} 
          className="add-btn-block" 
        />
      </div>

      {/* Render Children */}
      {page.children?.length > 0 && (
        <div className="children">
          <div className="vertical-line" />
          <div className="children-row" style={{ "--child-count": page.children.length }}>
            {page.children.map((childId, idx) => (
              <div key={childId} className="child-connector">
                {idx > 0 && <div className="horizontal-connector left" />}
                {idx < page.children.length - 1 && <div className="horizontal-connector right" />}
                <div className="vertical-line" />
                <PageBlock
                  pageId={childId}
                  pages={pages}
                  addTodo={addTodo}
                  deleteTodo={deleteTodo}
                  addChild={addChild}
                  deleteChild={deleteChild}
                  hasParent={true}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}