import { Close } from "@mui/icons-material"

const CloseButton = ({ close }) => {
    return (
        <span className="cursor-pointer" onClick={close}><Close sx={{ border: 1, backgroundColor: 'red', borderRadius: '100%', padding: 0.5, color: 'white', fontWeight: 800 }} /></span>
    )
}

export default CloseButton
