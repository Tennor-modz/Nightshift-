import styled from 'styled-components/macro';
import tw from 'twin.macro';

const SubNavigation = styled.div`
    ${tw`w-full overflow-x-auto`};
    background: rgba(11, 16, 23, 0.94);
    border-bottom: 1px solid rgba(160, 178, 198, 0.14);
    scrollbar-width: none;

    &::-webkit-scrollbar {
        display: none;
    }

    & > div {
        ${tw`flex items-center text-sm mx-auto px-2`};
        max-width: 1200px;
        gap: 0.25rem;

        & > a,
        & > div {
            ${tw`inline-block py-2.5 px-3.5 no-underline whitespace-nowrap transition-all duration-150`};
            color: #8795a5;
            font-size: 0.78rem;
            font-weight: 600;
            letter-spacing: 0.01em;
            border-bottom: 2px solid transparent;
            border-top-left-radius: 0.5rem;
            border-top-right-radius: 0.5rem;

            &:hover {
                color: #e6eef5;
                background: rgba(245, 158, 11, 0.08);
            }

            &:active,
            &.active {
                color: #fbbf24;
                background: rgba(245, 158, 11, 0.12);
                border-bottom-color: #f59e0b;
            }
        }
    }
`;

export default SubNavigation;
