import { useState } from "react";
import { DragDropContext } from "@hello-pangea/dnd";
import PageBlock from "./PageBlock";
import "./css/style.scss";

export default function App() {
  const [pages, setPages] = useState({
    root: { id: "root", todos: [], children: [] },
  });

  const addTodo = (pageId, text) => {
    if (!text.trim()) return;
    const todo = { id: `${pageId}-t-${Date.now()}`, text: text.trim() };
    setPages(prev => ({
      ...prev,
      [pageId]: { ...prev[pageId], todos: [...prev[pageId].todos, todo] },
    }));
  };

  const deleteTodo = (pageId, todoId) => {
    setPages(prev => ({
      ...prev,
      [pageId]: {
        ...prev[pageId],
        todos: prev[pageId].todos.filter(t => t.id !== todoId),
      },
    }));
  };

  const addChild = (parentId) => {
    const id = `page-${Date.now()}`;
    setPages(prev => ({
      ...prev,
      [id]: { id, todos: [], children: [] },
      [parentId]: { ...prev[parentId], children: [...prev[parentId].children, id] },
    }));
  };

  const deleteChild = (pageId) => {
    setPages(prev => {
        const newPages = { ...prev };
        delete newPages[pageId];

        Object.values(newPages).forEach(p => {
        if (p.children?.includes(pageId)) {
            p.children = p.children.filter(id => id !== pageId);
        }
        });

        return newPages;
    });
  };

  const onDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination) return;

    if (source.droppableId === destination.droppableId) {
      const page = pages[source.droppableId];
      const newTodos = Array.from(page.todos);
      const [moved] = newTodos.splice(source.index, 1);
      newTodos.splice(destination.index, 0, moved);

      setPages({
        ...pages,
        [source.droppableId]: {
          ...page,
          todos: newTodos,
        },
      });
    } else {
      const sourcePage = pages[source.droppableId];
      const destPage = pages[destination.droppableId];

      const sourceTodos = Array.from(sourcePage.todos);
      const destTodos = Array.from(destPage.todos);

      const [moved] = sourceTodos.splice(source.index, 1);
      destTodos.splice(destination.index, 0, moved);

      setPages({
        ...pages,
        [source.droppableId]: { ...sourcePage, todos: sourceTodos },
        [destination.droppableId]: { ...destPage, todos: destTodos },
      });
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="app">
        <PageBlock
          pageId="root"
          pages={pages}
          addTodo={addTodo}
          deleteTodo={deleteTodo}
          addChild={addChild}
          deleteChild={deleteChild}
        />
      </div>
    </DragDropContext>
  );
}
