import { Card, Box, IconButton, Tooltip } from '@mui/material';
import { Lock as LockIcon, LockOpen as LockOpenIcon, Delete as DeleteIcon } from '@mui/icons-material';
import type { Instance } from '../services/seriesType';
import Thumbnail from './imageGrid/Thumbnail';
import Metadata from './imageGrid/Metadata';

interface InstanceCardProps {
    instance: Instance;
    onPrivacyToggle: (id: string, currentPrivate: boolean) => void;
    onDelete: (id: string) => void;
}

export default function InstanceCard({ instance, onPrivacyToggle, onDelete }: InstanceCardProps) {
    const canTogglePublic = !instance.isPrivate ? true : instance.canBePublic;
    // Jeœli jest publiczna, mo¿na zmieniæ na prywatn¹ (zawsze). Jeœli jest prywatna, mo¿na zmieniæ na publiczn¹ tylko jeœli canBePublic = true.

    return (
        <Card sx={{ display: 'flex', flexDirection: 'row', position: 'relative', width: '49%', height: '100px' }}>
            <Thumbnail item={instance} />
            <Metadata item={instance} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, marginY: 'auto', marginX: '8px' }}>
                <Tooltip title={instance.canBePublic ? (instance.isPrivate ? 'Set public' : 'Set private') : 'Someone has already set this instance as public'}>
                    <span>
                        <IconButton
                            size="small"
                            onClick={() => onPrivacyToggle(instance.instanceId, instance.isPrivate)}
                            disabled={instance.isPrivate ? !instance.canBePublic : false}
                        >
                            {instance.isPrivate ? <LockIcon fontSize="small" /> : <LockOpenIcon fontSize="small" />}
                        </IconButton>
                    </span>
                </Tooltip>
                <Tooltip title="Delete">
                    <IconButton size="small" onClick={() => onDelete(instance.instanceId)}>
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Box>
        </Card>
    );
}