import React from 'react';
import { CardMedia } from '@mui/material';
import type { Instance, PublicSeries } from "../../services/seriesType";

interface ThumbnailProps {
    item: PublicSeries | Instance;
}

export default function Thumbnail({ item }: ThumbnailProps) {
    return (
        <CardMedia
            component="img"
            image={item.thumbnailUrl}
            sx={{
                width: 100,
                height: 100,
                objectFit: 'cover',
                backgroundColor: 'grey.200',
            }}
            onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                e.currentTarget.src = 'https://biggsinstitute.org/wp-content/uploads/sites/31/2018/09/200x300.png';
            }}
        />
    );
}