import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';

// Use throughout your app instead of plain `useDispatch`
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

// Use throughout your app instead of plain `useSelector`
export const useAppSelector = useSelector.withTypes<RootState>();
