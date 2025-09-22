import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Partner from "../models/Partner.js";

const authMiddleware = async (req, res, next) => {
  const authHeader = req.header("Authorization");
  if (!authHeader) {
    return res.status(401).json({ msg: "No token, authorization denied" });
  }

  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let user = await User.findById(decoded.id);
    if (!user) {
      user = await Partner.findById(decoded.id);
    }

    if (!user) {
      return res.status(401).json({ msg: "User/Partner not found" });
    }
    req.user = user; 
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

export default authMiddleware;



// import jwt from "jsonwebtoken";

// const authMiddleware = (req, res, next) => {
//     const authHeader = req.header("Authorization");
//     if (!authHeader) {
//         return res.status(401).json({ msg: "No token, authorization denied" });
//     }

//     const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;

//     try {
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);
//         req.user = decoded;
//         next();
//     } catch (error) {
//         res.status(401).json({ message: "jwt expired" });
//     }
// };  


// export default authMiddleware;
