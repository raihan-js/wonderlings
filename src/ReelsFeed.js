import React, { useRef, useState, useCallback } from 'react';
import { FlatList } from 'react-native';
import ReelItem from './ReelItem';

// Vertical, full-screen, snap-paging feed — the whole app.
export default function ReelsFeed({ videos, width, height, autoAdvance, muted, locked, onError }) {
  const listRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // viewabilityConfig / onViewableItemsChanged must be stable across renders.
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 80 }).current;
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems && viewableItems.length > 0) {
      const idx = viewableItems[0].index;
      if (idx != null) setActiveIndex(idx);
    }
  }).current;

  // When the current reel ends, glide to the next one — and wrap back to the
  // start after the last one, so the feed just keeps going with no swiping.
  const goNext = useCallback(() => {
    if (!listRef.current || videos.length === 0) return;
    const atEnd = activeIndex + 1 >= videos.length;
    const next = atEnd ? 0 : activeIndex + 1;
    listRef.current.scrollToIndex({ index: next, animated: !atEnd });
  }, [activeIndex, videos.length]);

  const renderItem = useCallback(
    ({ item, index }) => (
      <ReelItem
        video={item}
        isActive={index === activeIndex}
        width={width}
        height={height}
        autoAdvance={autoAdvance}
        muted={muted}
        locked={locked}
        onEnded={goNext}
        onError={onError}
      />
    ),
    [activeIndex, width, height, autoAdvance, muted, locked, goNext, onError]
  );

  return (
    <FlatList
      ref={listRef}
      data={videos}
      keyExtractor={(it, i) => `${it.id}_${i}`}
      renderItem={renderItem}
      pagingEnabled
      horizontal={false}
      directionalLockEnabled
      alwaysBounceHorizontal={false}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      snapToInterval={height}
      snapToAlignment="start"
      decelerationRate="fast"
      disableIntervalMomentum
      getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
      onScrollToIndexFailed={({ index }) => {
        // Fallback if the target isn't laid out yet (rare, thanks to getItemLayout).
        setTimeout(() => {
          listRef.current?.scrollToOffset({ offset: index * height, animated: true });
        }, 50);
      }}
      windowSize={3}
      maxToRenderPerBatch={2}
      initialNumToRender={2}
      removeClippedSubviews
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={viewabilityConfig}
    />
  );
}
