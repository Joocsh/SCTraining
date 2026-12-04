import { createContext, useContext } from 'react';

/* the course player (player.jsx), for the parts inside the lessons */
export const CourseCtx = createContext(null);
export const useCourse = () => useContext(CourseCtx);
/* one checkpoint task, for its choices, rows, list and buttons */
export const GateCtx = createContext(null);
/* a written-practice task, for the "saved" mark */
export const TaskCtx = createContext(null);
/* the parts a page draws itself (see Slot) */
export const SlotCtx = createContext({});
/* the page's own functions for the handlers its markup had inline (slots.__on), behind a
   value that never changes, so the lessons' markup does not draw again when the page's state does */
export const HandlersCtx = createContext({});
