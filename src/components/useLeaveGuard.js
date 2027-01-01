import {useEffect, useRef} from 'react';
import {Alert} from 'react-native';

// Never lose something half written to a stray back press. Set the returned
// ref to true once it's saved or deleted.
const useLeaveGuard = (navigation, changed, message) => {
  const finished = useRef(false);
  useEffect(
    () =>
      navigation.addListener('beforeRemove', event => {
        if (finished.current || !changed) {
          return;
        }
        event.preventDefault();
        Alert.alert('Leave without saving?', message, [
          {text: 'Keep writing', style: 'cancel'},
          {
            text: 'Leave',
            style: 'destructive',
            onPress: () => navigation.dispatch(event.data.action),
          },
        ]);
      }),
    [navigation, changed, message],
  );
  return finished;
};

export default useLeaveGuard;
