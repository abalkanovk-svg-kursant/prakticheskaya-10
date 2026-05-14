import jwt from 'jsonwebtoken';

const authMiddleware = (req, res, next) => {

    try {

        const authorization = req.headers.authorization;

        if (!authorization) {
            return res.status(401).json({
                message: 'Доступ запрещён'
            });
        }

        const [, token] = authorization.split(' ');

        if (!token) {
            return res.status(401).json({
                message: 'Токен отсутствует'
            });
        }

        const decodedUser = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET
        );

        req.user = decodedUser;

        next();

    } catch (error) {

        return res.status(401).json({
            message: 'Ошибка проверки токена'
        });
    }
};

export default authMiddleware;