import { CardContent, Typography, Stack, Grid } from "@mui/material";
import type { PublicSeries, Instance } from "../../services/seriesType";

interface MetadataProps {
    item: PublicSeries | Instance;
}

export default function Metadata({ item }: MetadataProps) {
    return (
        <CardContent sx={{ flex: 1, p: 1 }}>
            <Grid container spacing={0.5}>
                <Stack textAlign="left" marginRight="10px">
                    <Typography variant="body2" color="text.secondary" noWrap>
                        Study
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                        Series
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                        Modality
                    </Typography>
                </Stack>
                <Stack textAlign="left" maxWidth="180px" textOverflow="clip">
                    <Typography variant="body2" color="text.secondary" noWrap>
                        {item.studyDescription != "" ? item.studyDescription : "undefined"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                        {item.seriesDescription != "" ? item.seriesDescription : "undefined"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                        {item.modality != "" ? item.modality : "undefined"}
                    </Typography>
                </Stack>
            </Grid>
        </CardContent>
    );
}