import TrafficLightButton from '@/components/layout/MiniTerminal/TerminalWindow/TrafficLightButton';

/**
 * The macOS window lights, in the Mac's order and colours: red closes (ends the
 * session), yellow minimizes (folds into the tab, keeping the session), green
 * maximizes to a larger window and back.
 */
export default function TrafficLights({
    isMaximized,
    onClose,
    onMinimize,
    onToggleMaximize,
}: {
    isMaximized: boolean;
    onClose: () => void;
    onMinimize: () => void;
    onToggleMaximize: () => void;
}) {
    return (
        <div className="group flex items-center">
            <TrafficLightButton
                kind="close"
                label="Close terminal"
                onClick={onClose}
            />
            <TrafficLightButton
                kind="minimize"
                label="Minimize terminal"
                onClick={onMinimize}
            />
            <TrafficLightButton
                kind="zoom"
                label={
                    isMaximized ? 'Restore terminal size' : 'Maximize terminal'
                }
                onClick={onToggleMaximize}
            />
        </div>
    );
}
