import { Link } from "react-router-dom";

export default function Logo() {
    return (
        <Link to="/home" className="brand" aria-label="Sound, página inicial">
            <img src="/sound/sound-mark.png" alt="" />
            <strong>Sound</strong>
        </Link>
    );
}
